#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${DAILYMED_BASE_URL:-https://dailymed.nlm.nih.gov/dailymed/services}"

usage() {
  cat <<'EOF'
Usage:
  ./scripts/fetch-pill-markings.sh --drug-name "adderall xr"
  ./scripts/fetch-pill-markings.sh --ndc 50580-519-08

What it does:
  - For --drug-name, looks up DailyMed SPLs for the drug name
  - Resolves NDCs from matching SPL set IDs
  - Fetches imprint metadata for each NDC
  - Emits a normalized JSON array with fields useful for pill-avatar generation

Requirements:
  curl, jq
EOF
}

require_cmd() {
  local cmd="$1"
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Missing required command: $cmd" >&2
    exit 1
  fi
}

fetch_json() {
  local url="$1"
  curl -fsSL "$url"
}

normalize_rows() {
  jq '
    def row_to_object($cols):
      reduce range(0; ($cols | length)) as $i
        ({}; . + { ($cols[$i] | ascii_downcase): .[$i] });

    . as $root
    | ($root.COLUMNS // []) as $cols
    | ($root.DATA // [])
    | map(row_to_object($cols))
    | map({
        setid: .setid,
        splVersion: .spl_version,
        name: .name,
        productCode: .product_code,
        ndc: (.product_code // .ndc // .code),
        colorCode: .splcolor,
        colorText: .color_text,
        imprint: .splimprint,
        shapeCode: .splshape,
        shapeText: .shape_text,
        size: .splsize,
        score: .splscore,
        symbol: .splsymbol,
        coating: .splcoating,
        publishedDate: .published_date
      })
  '
}

collect_ndcs_from_setid() {
  local setid="$1"
  fetch_json "$BASE_URL/v2/spls/$setid/ndcs.json?pagesize=100" \
    | jq -r '.data.ndcs[]?.ndc // empty'
}

collect_imprints_for_ndc() {
  local ndc="$1"
  fetch_json "$BASE_URL/v1/ndc/$ndc/imprintdata.json" | normalize_rows
}

require_cmd curl
require_cmd jq

mode=""
drug_name=""
ndc=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --drug-name)
      mode="drug-name"
      drug_name="${2:-}"
      shift 2
      ;;
    --ndc)
      mode="ndc"
      ndc="${2:-}"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown argument: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if [[ "$mode" == "drug-name" && -z "${drug_name// }" ]]; then
  echo "--drug-name requires a value" >&2
  exit 1
fi

if [[ "$mode" == "ndc" && -z "${ndc// }" ]]; then
  echo "--ndc requires a value" >&2
  exit 1
fi

if [[ -z "$mode" ]]; then
  usage >&2
  exit 1
fi

if [[ "$mode" == "ndc" ]]; then
  collect_imprints_for_ndc "$ndc"
  exit 0
fi

spl_json="$(fetch_json "$BASE_URL/v1/drugname/${drug_name}/human/rxonly/spls.json")"

mapfile -t setids < <(jq -r '.DATA[]?[0] // empty' <<<"$spl_json")

if [[ "${#setids[@]}" -eq 0 ]]; then
  echo "[]" >&2
  exit 0
fi

tmpdir="$(mktemp -d)"
cleanup() {
  rm -rf "$tmpdir"
}
trap cleanup EXIT

for setid in "${setids[@]}"; do
  while IFS= read -r found_ndc; do
    [[ -n "$found_ndc" ]] || continue
    out_file="$tmpdir/${found_ndc//\//_}.json"
    if collect_imprints_for_ndc "$found_ndc" >"$out_file" 2>/dev/null; then
      :
    else
      rm -f "$out_file"
    fi
  done < <(collect_ndcs_from_setid "$setid")
done

if ! compgen -G "$tmpdir/*.json" >/dev/null; then
  echo "[]"
  exit 0
fi

jq -s '
  add
  | map(select((.imprint // "") != "" or (.shapeCode // "") != "" or (.colorText // "") != ""))
  | unique_by(.ndc, .imprint, .shapeCode, .colorText, .size)
  | sort_by(.name // "", .ndc // "", .imprint // "")
' "$tmpdir"/*.json
