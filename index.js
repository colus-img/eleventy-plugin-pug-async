/**
 *	@fileoverview Plugin for Eleventy 3. Provides support for Pug templates.
 */
import { randomUUID } from 'node:crypto';
import EleventyPugExtension from './extension.js'

/**
 *	@typedef {import('@11ty/eleventy').UserConfig} UserConfig
 */

/**
 *	@param {UserConfig} eleventyConfig
 *	@param {Object} [options = {}]
 */
export default function EleventyPluginPug(eleventyConfig, options = {}) {
	eleventyConfig.versionCheck(">=3.0.0-alpha.1");

	// Tell Eleventy to process `*.pug` files
	eleventyConfig.addTemplateFormats('pug')

	const promiseRegistry = new Map();
	const placeholderPrefix = 'PUG_ASYNC_PLACEHOLDER:';

	// Collect all filters and shortcodes from Eleventy
	const allFilters = {
		...(eleventyConfig.getFilters() || {}),
		...(eleventyConfig.getShortcodes() || {}),
		...(eleventyConfig.getPairedShortcodes() || {}),
	};

	const combinedFilters = {};

	for (const filterName in allFilters) {
		const filterFn = allFilters[filterName];

		combinedFilters[filterName] = function(...args) {
			// 'this' will be bound to the data object in extension.js
			const result = filterFn.apply(this, args);

			if (result && typeof result.then === 'function') {
				const id = randomUUID();
				promiseRegistry.set(id, { promise: result, filterName });
				return placeholderPrefix + id;
			} else {
				return result;
			}
		};
	}

	// Prepare extension object
	const PugExtension = EleventyPugExtension
	PugExtension.options = Object.assign(PugExtension.options, options, {
		filters: Object.assign({}, options.filters, combinedFilters),
		promiseRegistry,
		placeholderPrefix,
	})

	// Specify behavior for `*.pug` files
	eleventyConfig.addExtension('pug', PugExtension)
}
