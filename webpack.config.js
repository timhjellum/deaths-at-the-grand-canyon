const path = require('path')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const fs = require('fs')

// Shared HTML partials. A page template uses one with <%= footer %>.
// They are re-read on every build, and WatchPartials makes the dev
// server rebuild when one is edited. Inside a partial:
//   <!-- only:about.html --> ... <!-- /only -->  shows on that page only
//   a link to the page being built gets aria-current="page"
const PARTIALS = {
	header: path.resolve(__dirname, 'src/partials/header.html'),
	footer: path.resolve(__dirname, 'src/partials/footer.html'),
};

function renderPartial(html, page) {
	return html
		.replace(/^\s*<!--[\s\S]*?-->\s*/, '') // the explanatory comment at the top
		.replace(/<!--\s*only:([\w.-]+)\s*-->([\s\S]*?)<!--\s*\/only\s*-->/g,
			(all, only, body) => (only === page ? body : ''))
		.replace(new RegExp('<a href="' + page.replace(/\./g, '\\.') + '"', 'g'),
			'<a href="' + page + '" aria-current="page"');
}

// Keeps html-webpack-plugin's own template variables and adds the partials.
function withPartials(compilation, assets, assetTags, options) {
	const page = options.filename;
	const partials = {};
	for (const [name, file] of Object.entries(PARTIALS)) {
		partials[name] = renderPartial(fs.readFileSync(file, 'utf8'), page);
	}
	return {
		compilation,
		webpackConfig: compilation.options,
		htmlWebpackPlugin: { tags: assetTags, files: assets, options },
		...partials,
	};
}

class WatchPartials {
	apply(compiler) {
		compiler.hooks.afterCompile.tap('WatchPartials', (compilation) => {
			Object.values(PARTIALS).forEach((file) => compilation.fileDependencies.add(file));
		});
	}
}

const isProduction = process.env.NODE_ENV == 'production';


const stylesHandler = isProduction ? MiniCssExtractPlugin.loader : 'style-loader';




const config = {
	entry: {
		main: './script.js',
		pages: './pages.js',
	},
	output: {
		path: path.resolve(__dirname, 'dist'),
	},
	devServer: {
		open: true,
		host: 'localhost',
		hot: true,
	},
	plugins: [
		new WatchPartials(),
		new HtmlWebpackPlugin({
			template: 'index.html',
			filename: 'index.html',
			templateParameters: withPartials,
			chunks: ['main'],
		}),
		new HtmlWebpackPlugin({
			template: 'about.html',
			filename: 'about.html',
			templateParameters: withPartials,
			chunks: ['pages'],
		}),
		new HtmlWebpackPlugin({
			template: 'contact.html',
			filename: 'contact.html',
			templateParameters: withPartials,
			chunks: ['pages'],
		}),

		new HtmlWebpackPlugin({
			template: 'googlecee6295620a8d037.html',
			filename: 'googlecee6295620a8d037.html',
		}),
	],
	module: {
		rules: [
			{
				test: /\.(js|jsx)$/i,
				loader: 'babel-loader',
			},
			{
				test: /\.css$/i,
                use: [stylesHandler, 'css-loader', 'less-loader'],
			},
			{
				test: /\.less$/i,
				use: [stylesHandler, 'css-loader', 'less-loader'],
			},
			            {
                test: /\.(woff2?|ttf|eot)(\?v=\w+)?$/,
                type: 'asset/resource',
                generator: {
                    filename: 'fonts/[name][ext][query]',
                }
            },
            {
                test: /\.(png|jpg|gif|ico|svg|webp|json|py|webmanifest|txt|xml)(\?.*)?$/,
                type: 'asset/resource',
				 generator: {
                    filename: '[name][ext][query]',
                }
            },
		],
	},
};

module.exports = () => {
	if (isProduction) {
		config.mode = 'production';
		config.plugins.push(new MiniCssExtractPlugin());
	} else {
		config.mode = 'development';
	}
	return config;
};
