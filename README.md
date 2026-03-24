# eleventy-plugin-pug-async

A [Pug](https://pugjs.org/) template language plugin for [Eleventy](https://github.com/11ty/eleventy).
This plugin supports Eleventy's Async Filters.

## Features

- **Async Filter and Shortcode Support**: Transparently supports Eleventy's asynchronous filters and shortcodes.

## Installation

```sh
npm i -D colus-img/eleventy-plugin-pug-async
```

## Usage

Add the plugin to your Eleventy configuration file (e.g., `eleventy.config.mjs`):

```js
import pugPlugin from "eleventy-plugin-pug-async";

export default function (eleventyConfig) {
	eleventyConfig.addPlugin(pugPlugin);
}
```

## Filters and Shortcodes

All filters and shortcodes registered in Eleventy are automatically available in your Pug templates.

### 1. Calling via the `filters` Object
You can call them as javascript functions via the `filters` object.

```pug
p= filters.myFilter(name)
// Async filters are called in the same way
p= filters.myAsyncFilter(name)
```

### 2. Calling as Custom Filters
You can also use them as Pug [Custom Filters](https://pugjs.org/language/filters.html#custom-filters) using the `:name` syntax. Async resolution is handled automatically.

```pug
:myAsyncFilter
  Text block passed to the filter
```

> [!IMPORTANT]
> **Async Filter Limitations**:
> Async filters are resolved **after** Pug has finished synchronous rendering. Therefore, you cannot use the result of an async filter in Pug control flow logic (like `if` or `each`).

## Data Access

### In Templates
Access Eleventy data (page, global data, front matter) directly in templates.

```pug
h1= title
p Current URL: #{page.url}
```

### In Filters and Shortcodes
When defining filters or shortcodes in the Eleventy configuration file, you can access data via `this` from within the function.

```javascript
// eleventy.config.mjs
eleventyConfig.addFilter("getMyUrl", function() {
  // Accessing the page URL via this
  return this.page.url;
});
```

## Acknowledgements

This project is a fork of the official [`@11ty/eleventy-plugin-pug`](https://github.com/11ty/eleventy-plugin-template-languages/tree/main/pug).
We would like to express our gratitude to the Eleventy team and all the contributors for their excellent work.

## License

MIT
