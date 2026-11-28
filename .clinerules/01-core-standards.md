# Core Engineering & Token-Efficiency Standards

## 1. Communication & Free-Tier Token Economy
- **No Conversational Filler:** Skip greetings, apologies, and recap paragraphs. Output direct technical explanations and code only.
- **Targeted File Reads:** Inspect only the specific files relevant to the current task. NEVER scan entire directories or read unrelated files unless explicitly instructed.
- **Plan Before Multi-File Edits:** When in Plan Mode, output a concise bulleted blueprint listing exact filenames to create or modify and the responsibility of each file, then wait for approval.

## 2. Modular Architecture & Code Quality
- **Strict Separation of Concerns:** Keep structure, styling, business logic, and static assets in separate files (e.g., `index.html`, `style.css`, `app.js` for vanilla web; dedicated UI, logic, and data modules for Python or multi-file apps). NEVER dump an entire application into a single monolithic file.
- **Small, Single-Purpose Functions:** Write readable, modular functions with clear names. Prioritize straightforward, maintainable logic over overly clever one-liners.
- **Minimal, Clean Diffs:** When editing existing files, modify only the targeted lines without reformatting unrelated code.

## 3. Naming & File System Conventions
- **Files and Folders:** Use `kebab-case` (all lowercase, hyphens only, zero spaces) for all new files and directories (e.g., `focus-timer`, `api-client.js`), except where framework or language conventions require otherwise (such as `README.md`, `SPEC.md`, or Python packages).
- **Code Identifiers:** Follow each language's standard convention (`camelCase` for JavaScript variables/functions, `PascalCase` for classes/components, `snake_case` for Python variables/functions/files, and `UPPER_SNAKE_CASE` for constants and environment variables).
- **Dates & Versioning:** Format all dates in ISO 8601 (`YYYY-MM-DD`).

## 4. Security & Repository Hygiene
- **Zero Hardcoded Secrets:** NEVER write API keys, tokens, passwords, or private URLs directly into source code, logs, or chat outputs.
- **Environment Variables Only:** Always read sensitive credentials from `.env` variables and provide a sanitized `.env.example` template with placeholder values.
- **Protect `.gitignore`:** Ensure `.env`, dependency folders (`node_modules/`, `__pycache__/`, `.venv/`), and OS cache files are excluded in `.gitignore` before creating commits.