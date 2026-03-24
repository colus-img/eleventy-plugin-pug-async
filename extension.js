import debugUtil from 'debug'
import pug from 'pug'

import DEFAULT_PUG_OPTIONS from './defaults.js'


const debug = debugUtil('Eleventy:Plugins:Pug')
const debugDev = debugUtil('Dev:Eleventy:Plugins:Pug')


const extension = {
	outputFileExtension: 'html',
	options: DEFAULT_PUG_OPTIONS,

	async init() {
		debug('Plugin initialized.')
		debugDev('%O', this)
	},

	/**
	 *	Provides runtime Pug compilation for Eleventy.
	 *	@param {String} inputSource - Source of the input file
	 *	@param {String} inputPath   - Path of the input file
	 *	@returns {String} The resulting code returned by Pug (currently, `pug.render()`).
	 */
	async compile(inputSource, inputPath) {
		debugDev('inputSource: %s', inputSource)
		debugDev('inputPath: %s', inputPath)

		//	@TODO:	Determine if Eleventy provides a built-in way to
		//			detect when rendering a layout.

		//	sometimes this is a layout, in which case it will
		//	not be the same as `page.inputPath` (see `page`, below).
		//
		// const filename = path.resolve('.', inputPath)
		// debug('compile resolved inputPath to filename: %s', filename)

		//	@TODO: Register Pug template dependencies for caching & performance
		//	@see	https://www.11ty.dev/docs/languages/custom/#registering-dependencies

		/** @param {Object} arg - Provided by Eleventy at runtime	*/
		return async function (arg) {
			debugDev('rendering... received arg: %O', arg)
			debug('about to render... inputPath: %O', inputPath)

			const { filters, promiseRegistry, placeholderPrefix } = extension.options;

			// Create a new object that inherits from the 11ty data object
			// This is more robust for Eleventy 3.0's Proxy-based data
			const renderOptions = Object.create(arg);
			Object.assign(renderOptions, {
				basedir: arg.eleventy.directories.includes,
				filename: inputPath,
				filters: filters,
			});

			// Bind each filter to the current data context so filters can access this.page, etc.
			if (renderOptions.filters) {
				const boundFilters = {};
				for (const name in renderOptions.filters) {
					boundFilters[name] = renderOptions.filters[name].bind(renderOptions);
				}
				renderOptions.filters = boundFilters;
			}

			try {
				let html = pug.render(inputSource, renderOptions);

				// Resolve async filters if any placeholders exist
				if (promiseRegistry && html.includes(placeholderPrefix)) {
					const regex = new RegExp(placeholderPrefix + "([0-9a-f-]+)", "g");
					const matches = [...html.matchAll(regex)];

					if (matches.length > 0) {
						const promises = [];
						const matchData = [];

						for (const match of matches) {
							const id = match[1];
							const placeholder = match[0];
							if (promiseRegistry.has(id)) {
								const item = promiseRegistry.get(id);
								promises.push(item.promise);
								matchData.push({ id, placeholder, filterName: item.filterName });
							}
						}

						if (promises.length > 0) {
							const results = await Promise.all(promises);
							for (let i = 0; i < results.length; i++) {
								const { id, placeholder } = matchData[i];
								html = html.replace(placeholder, results[i]);
								promiseRegistry.delete(id);
							}
						}
					}
				}
				return html;
			} catch (e) {
				console.error(`Error rendering Pug template ${inputPath}:`, e);
				throw e;
			}
		}
	}
}

export default extension;
