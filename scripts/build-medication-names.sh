#!/usr/bin/env bash
set -euo pipefail

OUT_FILE="${1:-medication_names.txt}"
MANIFEST_URL="${MANIFEST_URL:-https://api.fda.gov/download.json}"
WORK_DIR="$(mktemp -d)"
NAMES_RAW_FILE="$WORK_DIR/names_raw.txt"
ZIP_DIR="$WORK_DIR/zips"

cleanup() {
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT

require_cmd() {
  local cmd="$1"
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Missing required command: $cmd" >&2
    exit 1
  fi
}

require_cmd curl
require_cmd jq
require_cmd unzip

mkdir -p "$ZIP_DIR"

format_bitrate() {
  local bytes_per_sec="${1:-0}"
  awk -v bps="$bytes_per_sec" 'BEGIN {
    bits = (bps + 0) * 8;
    if (bits >= 1000000000) {
      printf "%.2f Gbps", bits / 1000000000;
    } else if (bits >= 1000000) {
      printf "%.2f Mbps", bits / 1000000;
    } else if (bits >= 1000) {
      printf "%.2f Kbps", bits / 1000;
    } else {
      printf "%.0f bps", bits;
    }
  }'
}

echo "Fetching openFDA download manifest..."
manifest_json="$(curl -fsSL "$MANIFEST_URL")"

export_date="$(jq -r '.results.drug.ndc.export_date // "unknown"' <<<"$manifest_json")"
partition_count="$(jq -r '.results.drug.ndc.partitions | length' <<<"$manifest_json")"
total_records="$(jq -r '[.results.drug.ndc.partitions[]?.records // 0] | add // 0' <<<"$manifest_json")"

if [[ "$partition_count" -eq 0 ]]; then
  echo "No NDC partitions found in manifest." >&2
  exit 1
fi

echo "NDC export date: $export_date"
echo "NDC records reported by API: $total_records"
echo "Partitions: $partition_count"

records_done=0
part_index=0
bytes_done=0
> "$NAMES_RAW_FILE"

while IFS=$'\t' read -r file_url part_records; do
  part_index=$((part_index + 1))
  zip_path="$ZIP_DIR/part-$(printf '%04d' "$part_index").zip"

  printf '\n[%d/%d] Downloading %s\n' "$part_index" "$partition_count" "$file_url"
  curl_stats="$(
    curl --fail --location --silent --show-error \
      --output "$zip_path" \
      --write-out '%{speed_download}\t%{size_download}' \
      "$file_url"
  )"
  download_speed="${curl_stats%%$'\t'*}"
  download_size="${curl_stats#*$'\t'}"
  bytes_done=$((bytes_done + ${download_size%.*}))
  printf '[%d/%d] API bitrate: %s\n' "$part_index" "$partition_count" "$(format_bitrate "$download_speed")"
  printf '[%d/%d] API bytes downloaded: %d\n' "$part_index" "$partition_count" "$bytes_done"

  printf '[%d/%d] Extracting medication names...\n' "$part_index" "$partition_count"
  unzip -p "$zip_path" \
    | jq -r '
      .results[]?
      | (
          .brand_name?,
          .generic_name?,
          .proprietary_name?,
          .nonproprietary_name?,
          .substance_name?,
          .active_ingredients[]?.name?,
          .openfda.substance_name[]?,
          .openfda.brand_name[]?,
          .openfda.generic_name[]?,
          .openfda.pharm_class_epc[]?,
          .openfda.pharm_class_moa[]?
        )
      | select(type == "string")
      | gsub("^\\s+|\\s+$"; "")
      | select(length > 0)
    ' >> "$NAMES_RAW_FILE"

  medications_done="$(wc -l < "$NAMES_RAW_FILE" | tr -d ' ')"
  printf '[%d/%d] Medications processed: %d\n' "$part_index" "$partition_count" "$medications_done"

  records_done=$((records_done + part_records))
  if [[ "$total_records" -gt 0 ]]; then
    pct=$((records_done * 100 / total_records))
  else
    pct=0
  fi
  printf '[%d/%d] Progress: %d%% (%d/%d records)\n' "$part_index" "$partition_count" "$pct" "$records_done" "$total_records"
done < <(jq -r '.results.drug.ndc.partitions[] | [.file, (.records // 0)] | @tsv' <<<"$manifest_json")

sort -f -u "$NAMES_RAW_FILE" > "$OUT_FILE"
unique_count="$(wc -l < "$OUT_FILE" | tr -d ' ')"

printf '\nDone.\n'
echo "Wrote $unique_count unique medication names to $OUT_FILE"
