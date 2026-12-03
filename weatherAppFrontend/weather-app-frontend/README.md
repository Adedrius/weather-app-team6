# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


## AI Feature — Weather History Summary

**Implemented by Richmond Asante**

On the History page, choose **All cities** or a specific city, then click
**Summarize History**. The summary appears above the saved weather cards.

With one saved reading, the summary describes the recorded conditions.
With multiple readings, it can report temperature ranges and compare conditions.

### Run locally

1. Start the Spring Boot backend so the History page can load saved readings.
2. Set `OPENAI_API_KEY` in the terminal that will start the frontend. Keep the key out of Git.
3. From `weatherAppFrontend/weather-app-frontend`, run `npm run dev`.
4. Sign in, open **History**, and click **Summarize History**.

The Vite development server calls the OpenAI Responses API and keeps the API key out of the browser.

### Reference

- [OpenAI Responses API](https://platform.openai.com/docs/api-reference/responses)
