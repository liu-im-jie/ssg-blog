import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
import {resolve} from 'path';
import markdown from 'vite-plugin-md'

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        vue({
            include: [/\.vue$/, /\.md$/],
        }),
        markdown({
            markdownItOptions: {
                html: true, // 允许HTML标签，以便更好地格式化博客内容
                linkify: true, // 自动将URL转换为链接
                typographer: true, // 启用排版功能，改善文本显示
            },
            transforms: {
                before: (code) => process.env.SSR ? code : '',
            },
        }),
    ],
    resolve: {
        alias: {
            '@': resolve(__dirname, 'src')
        }
    },
    ssr: {
        noExternal: ['highlight.js'], // 避免外部化highlight.js以确保代码高亮正常工作
        hydrateOptions: {
            mismatches: 'ignore',
            timeout: 5000,
            ignoreSelectors: ['tbdiv', '#external-widgets']
        }
    },
    build: {
        // 优化构建配置
        minify: 'terser',
        terserOptions: {
            compress: {
                drop_console: true, // 移除控制台日志
                drop_debugger: true // 移除调试器语句
            }
        },
        rollupOptions: {
            output: {
                manualChunks: (id) => {
                    // 为客户端构建创建 chunks
                    if (!process.env.SSR) {
                        // 处理 markdown 相关依赖
                        if (id.includes('marked') || id.includes('highlight.js')) {
                            return 'markdown';
                        }
                    }
                    // 注意：不再为 vue 和 vue-router 创建单独的 chunk
                    // 在 SSR 模式下，它们被视为外部模块
                }
            }
        }
    }
})
