# DV Dev Tools Container v1.1.0

A lightweight launcher for five independent DV Dev Tools applications. The container provides a shared home screen, navigation, theme control, and full-screen embedded launch. Each application remains a separate standalone package.

## Included applications

| Tool | Included application version | Launch path |
|---|---:|---|
| Project Structure Viewer (PSV) | 1.5 | `tools/psv/index.html` |
| File Reference Checker (FRC) | 1.0.0 | `tools/frc/index.html` |
| Code Formatter (CF) | CF_1_2 | `tools/cf/index.html` |
| Comment Generator (CG) | 1.2 | `tools/cg/index.html` |
| README Generator (RG) | 0.6.0 | `tools/rg/index.html` |

Versions above are taken from the individual application README files, not inferred from archive filenames.

## Folder structure

```text
DV_Dev_Tools_Container_v1.0/
  index.html
  css/styles.css
  js/app.js
  tools/registry.json
  tools/psv/   complete standalone PSV package
  tools/frc/   complete standalone FRC package
  tools/cf/    complete standalone CF package
  tools/cg/    complete standalone CG package
  tools/rg/    complete standalone RG package
```

## Run

1. Extract the ZIP archive.
2. Open the extracted `DV_Dev_Tools_Container_v1.0` folder.
3. For best compatibility, serve the folder using a local static HTTP server and open its `index.html` in a browser.
4. Select a tool from the home screen or navigation drawer.
5. Use **Back to DV Dev Tools** to return to the container.

Opening through `file://` may work for the home screen, but browser restrictions can affect embedded applications, ZIP handling, downloads, and clipboard features. Koder Preview and mobile compatibility should be tested on the target device.

## Integration design

- Applications are launched from their own `index.html` in a full-screen iframe.
- The container does not merge application JavaScript or CSS.
- Each application retains its own assets, themes, controls, and workflow.
- Shared navigation and theme controls belong to the container.
- The login, account, and settings controls are design-stage placeholders; authentication and account management are not implemented.

## Source preservation

The five application folders were copied from the uploaded `DV_Dev_Tools_Complete_Source_Collection_v1.0` package. Their internal folder structures and bundled files were retained. The container home-page descriptions and registry were updated to match the capabilities and version labels in the application READMEs. No claim is made that the applications are connected through a shared analysis engine.

## Verification

Package-level checks verify that each registered launch file exists and that the ZIP archive is structurally valid. This does not replace interactive testing in desktop browsers, Koder Preview, or on iPhone.


## Navigation update — v1.1.0
- The main container sidebar remains accessible while a tool is open; selecting another tool switches the workspace directly.
- Each standalone tool includes an **Other Tools** selector to switch to another tool in the container.
- Tools remain independently launchable; cross-tool switching falls back to the standalone parent path when not embedded.


## Version 1.2.0 — Unified navigation
- Removed duplicate tool-local sidebars and tool switchers from the embedded experience.
- The container sidebar is now the only tool navigation menu across Home and all five applications.
- Sidebar can be hidden and reopened on desktop and mobile.
- Tool switching uses the same active navigation state and workspace for every application.
- Removed the extra in-stage return bar; the shared sidebar provides the single navigation path.


## Version 1.3.0 — Header removal and workspace expansion

- Removed the container-wide top header (brand, title, account controls, and duplicate theme control).
- Retained each embedded tool's own compact header and its existing controls.
- Kept the single collapsible shared sidebar as the container navigation.
- Added a small floating navigation button when the sidebar is hidden (and on mobile when closed).
- Expanded the embedded tool workspace to begin at the top edge of the application viewport.
- Light/dark mode and Settings remain accessible from the shared sidebar.
