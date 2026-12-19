import { defineConfig, bindings } from "cf/config"
export default defineConfig({
 worker:{name:"abimael-portfolio",compatibilityDate:"2026-04-01",entrypoint:"./src/worker.mjs",
 assets:{runWorkerFirst:true},
 env:{DB:bindings.d1({name:"abimael-cms"}),FILES:bindings.r2({name:"abimael-downloads"}),ASSETS:bindings.assets()}}
})
