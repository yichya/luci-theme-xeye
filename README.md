# luci-theme-xeye

The XEyE LuCI theme, ported from the old Lua/XHTML theme API to the current
ucode template API used by OpenWrt master.

The visual design is intentionally kept close to the original 2011 theme:
dark teal header, black top menu, fixed-width left sidebar. It is desktop
only; there is no responsive layout and no dark mode.

## Usage

Clone this repository into `package/extra` of an OpenWrt buildroot:

```sh
git clone <this repo> package/extra/luci-theme-xeye
make menuconfig
```

Then select `LuCI` -> `Themes` -> `luci-theme-xeye`, build and install the
package.

The theme registers itself as `Xeye` and sets `luci.main.mediaurlbase` on
first installation. It can also be selected at runtime in
`System` -> `System` -> `Language and Style` -> `Design`.

## Layout

- `ucode/template/themes/xeye/` - header, footer and login page templates
- `htdocs/luci-static/xeye/cascade.css` - theme stylesheet
- `htdocs/luci-static/resources/menu-xeye.js` - top menu and sidebar renderer
- `root/etc/uci-defaults/30_luci-theme-xeye` - theme registration

## License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE).

## AI-assisted development

Development of this theme is assisted by [OpenCode](https://opencode.ai)
using the DeepSeek V4.1 Flash coding model, together with standard tools such
as Git and the OpenWrt buildroot/LuCI toolchain for building and router-side
verification.

## Differences from the original

- Menus are rendered client-side from the LuCI menu JSON tree.
- All navigation (categories, pages and logout) is shown as a single tree in the left sidebar.
- The login page uses the current `sysauth` template API.
- Dead `cbi/*.gif` icon references were removed; modern `.cbi-button` and
  dropdown widgets received matching styles.
- No mobile/responsive layout and no dark mode, by design.
