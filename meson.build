project('rocket-pill-counter', 'c', version: '0.1.0', meson_version: '>=0.60.0')

gjs = find_program('gjs', required: false)
node = find_program('node', required: false)

app_js = files('app.js')
tray_js = files('tray-indicator.js')
css = files('styles.css')
readme = files('README.md')
medication_names = files('scripts/medication_names.txt')

glib_compile_resources = find_program('glib-compile-resources', required: false)
resource_xml = files('com.rocket.PillCounter.gresource.xml')

if glib_compile_resources.found()
  custom_target(
    'pill-counter-gresource',
    input: [resource_xml, css],
    output: 'com.rocket.PillCounter.gresource',
    command: [
      glib_compile_resources,
      '@INPUT0@',
      '--target=@OUTPUT@',
      '--sourcedir=@CURRENT_SOURCE_DIR@',
      '--internal',
    ],
    build_by_default: true,
  )
endif

if gjs.found()
  run_target(
    'run',
    command: [gjs, meson.current_source_dir() / 'app.js'],
  )
endif

if node.found()
  run_target(
    'check',
    command: [node, '--check', meson.current_source_dir() / 'app.js'],
  )
endif

install_data(
  app_js,
  install_dir: get_option('bindir'),
  rename: 'pill-counter',
  install_mode: 'rwxr-xr-x',
)

install_data(
  [tray_js, css, readme, resource_xml, medication_names],
  install_dir: get_option('datadir') / 'rocket-pill-counter',
  rename: ['tray-indicator.js', 'styles.css', 'README.md', 'com.rocket.PillCounter.gresource.xml', 'medication_names.txt'],
)

install_subdir(
  'assets',
  install_dir: get_option('datadir') / 'rocket-pill-counter',
)

install_subdir(
  'fonts',
  install_dir: get_option('datadir') / 'rocket-pill-counter',
)
