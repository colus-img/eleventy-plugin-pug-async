# eleventy-plugin-pug-async

[Eleventy](https://github.com/11ty/eleventy)で[Pug](https://pugjs.org/) テンプレートエンジンを使用するためのプラグインです。
このプラグインはEleventyのAsync Filters（非同期フィルター）に対応しています。

## 特徴

- **非同期フィルター・ショートコード対応**: Eleventy の非同期フィルターやショートコードを透過的にサポートしています。

## インストール

```sh
npm i -D colus-img/eleventy-plugin-pug-async
```

## 使い方

Eleventyの設定ファイル（例: `eleventy.config.mjs`）にプラグインを追加します：

```js
import pugPlugin from "@11ty/eleventy-plugin-pug";

export default function (eleventyConfig) {
	eleventyConfig.addPlugin(pugPlugin);
}
```

## フィルターとショートコード

Eleventy に登録されたすべてのフィルターとショートコードは、自動的に利用可能になります。

### 1. `filters` オブジェクトを介した呼び出し
テンプレート内で `filters` オブジェクトを介してjavascriptの関数として呼び出せます。

```pug
p= filters.myFilter(name)
// 非同期フィルターも同様に呼び出せます
p= filters.myAsyncFilter(name)
```

### 2. カスタムフィルター形式での呼び出し
Pug の[カスタムフィルター](https://pugjs.org/language/filters.html#custom-filters)（`:name`）形式でも呼び出すことが可能です。この形式でも非同期処理は自動的に解決されます。

```pug
:myAsyncFilter
  フィルターに渡されるテキストブロック
```

> [!IMPORTANT]
> **非同期フィルターの制限事項**:
> 非同期フィルターは、Pug が同期的にレンダリングを終えた**後**に解決されます。そのため、非同期フィルターの実行結果を Pug の制御構文（`if` や `each` など）の条件判定に使用することはできません。

## データアクセス

### テンプレート内
Eleventy のデータ（`page`, `global data`, `front matter`）に直接アクセス可能です。

```pug
h1= title
p 現在のURL: #{page.url}
```

### フィルターとショートコード内
Eleventyの設定ファイルでフィルターやショートコードを定義する際には、関数内から`this`を介してデータにアクセスできます。

```javascript
// eleventy.config.mjs
eleventyConfig.addFilter("getMyUrl", function() {
  // this を介して現在のページの URL にアクセス
  return this.page.url;
});
```

## 謝辞

このプロジェクトは、Eleventy 公式の [`@11ty/eleventy-plugin-pug`](https://github.com/11ty/eleventy-plugin-pug) をフォークしたものです。
素晴らしい基盤を提供してくださった Eleventy チームおよびすべてのコントリビューターの皆様に深く感謝いたします。

## ライセンス

MIT
