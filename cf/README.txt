DV CODE FORMATTER — CF_1_2

Standalone, local-first source file formatter. Open index.html in a modern browser or compatible local HTML preview. No account, server, API, or network connection is required.

CF_1_2 SECTION SPACING
A new Section Spacing preference inserts blank lines between recognizable logical boundaries:
- No automatic insertion: leaves spacing to the existing formatter and source.
- Between major sections and actions (default): inserts separation before major HTML landmarks, JavaScript function/class/action declarations, and top-level CSS selector groups.
- More spacing between logical sections: also separates additional HTML containers/headings and more JavaScript section markers.
Existing blank-line settings still control cleanup. When automatic section spacing is enabled, it preserves the inserted single blank lines so the feature is not undone by the cleanup setting.

CURRENT FORMATTERS
- HTML and XML: basic tag nesting and indentation.
- CSS: basic rule/property layout.
- JSON: strict JSON parsing and consistent indentation.
- JavaScript: conservative structural layout. This is not a full JavaScript parser and may not correctly format every modern syntax pattern.
- Markdown: trailing whitespace cleanup.
- Plain text: whitespace cleanup.

HTML FORMATTER
- Keeps inline elements and their text together where practical.
- Places nested block elements on separate indented lines.
- Keeps tag attributes together.
- Handles common void elements such as meta, link, img, and input.
- Preserves comments and declarations as separate lines.

IMPORTANT LIMITATIONS
This release does not bundle Prettier or js-beautify. Python, SQL, Java, C/C++, TypeScript, SCSS and other languages are not currently supported. JavaScript formatting is intentionally labeled basic. HTML formatting is structural and does not implement a complete HTML5 parser; complex raw-text content and unusual malformed markup may need manual review. Section spacing uses conservative pattern recognition and may not identify every possible logical boundary.

PREFERENCES
Indent size (2/4/8 spaces or tabs), line width, blank-line handling, section spacing, trailing whitespace, final newline, quote preference and semicolon preference. Some advanced preferences are reserved for future language-specific engines and do not alter syntax in this release.

WORKFLOW
1. Upload one text-based source file.
2. Expand Formatting Preferences from the horizontal bar.
3. Review or change the detected language and formatting options.
4. Select Format File and review the preview.
5. Download the formatted copy. The original file is never overwritten.

PRIVACY
All file reading and formatting happens in the browser. Files are not uploaded and code is never executed. Do not use this tool on binary files.

Version: CF_1_2


DVDS CORE PACKAGE
This project includes the complete dvd_v2.0 folder. It contains the DVDS Core reference implementation, specification, adapters, tests, and integration documentation. The folder is bundled locally; no network or central installation is required. The application's existing workflow has not been changed to invoke the parser unless explicitly documented elsewhere.
