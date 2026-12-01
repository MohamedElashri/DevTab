project('DevTab', meson_version: '>=1.3.0')

npm = find_program('npm')
bash = find_program('bash')
source = meson.project_source_root()
build = meson.project_build_root()

run_target('setup', command: [npm, '--prefix', source, 'ci'])
run_target('dev', command: [npm, '--prefix', source, 'run', 'start'])

foreach browser : get_option('browsers')
  extension = custom_target(browser,
    output: browser + '.stamp',
    command: [bash, '-ec', 'output="$1"; shift; "$@"; touch "$output"',
              'bash', '@OUTPUT@', bash, files('script/build.sh'), browser,
              '--outDir', build / browser],
    build_always_stale: true, build_by_default: true,
  )
  run_target('package-' + browser,
    command: [bash, files('script/package.sh'), browser, build / browser,
              build / (browser + '_extension.zip')],
    depends: extension,
  )
endforeach

test('lint', npm, args: ['run', 'lint'], workdir: source)
test('types', npm, args: ['run', 'typecheck'], workdir: source)
test('unit', npm, args: ['test'], workdir: source)
