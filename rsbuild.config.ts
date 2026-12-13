import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [pluginReact()],

  source: {
    entry: {
      index: './src/index.tsx',
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify(
        process.env.NODE_ENV || 'development'
      ),
      'process.env.APP_AUTH_URL': JSON.stringify(
        process.env.APP_AUTH_URL || 'http://localhost:8888'
      ),
    },
  },

  html: {
    template: './public/index.html',
  },

  server: {
    port: 2003,
    open: false,
    historyApiFallback: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers':
        'X-Requested-With, content-type, Authorization',
    },
  },

  output: {
    assetPrefix: 'auto',
    distPath: {
      root: 'dist',
    },
    cleanDistPath: true,
  },

  // Module Federation: mfex-shell loads `xtreak/App` from remoteEntry.js.
  moduleFederation: {
    options: {
      name: 'xtreak',
      filename: 'remoteEntry.js',
      exposes: {
        './App': './src/App.tsx',
      },
      shared: {
        react: {
          singleton: true,
          eager: true,
          requiredVersion: '^19.1.0',
        },
        'react-dom': {
          singleton: true,
          eager: true,
          requiredVersion: '^19.1.0',
        },
        'react/jsx-runtime': {
          singleton: true,
          eager: true,
          requiredVersion: '^19.1.0',
        },
        'react/jsx-dev-runtime': {
          singleton: true,
          eager: true,
          requiredVersion: '^19.1.0',
        },
      },
    },
  },

  tools: {
    rspack: {
      resolve: {
        extensions: ['.ts', '.tsx', '.js', '.jsx'],
      },
    },
  },

  performance: {
    chunkSplit: {
      strategy: 'split-by-experience',
    },
  },

  dev: {
    hmr: true,
    liveReload: true,
  },
});
