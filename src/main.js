import App from './App.vue'
import './assets/scss/style.scss'
import 'highlight.js/styles/atom-one-dark.css';
import '@/assets/scss/markdown.scss';
import {routes} from '@/router/index.js'
import {ViteSSG} from "vite-ssg";

export const createApp = ViteSSG(
    App,
    {routes},
    ({app, router, initialState, isClient, onSSRAppRendered}) => {
    }
)
