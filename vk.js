// ==UserScript==
// @name         vk inject
// @namespace    http://tampermonkey.net/
// @version      2026-01-16
// @description  try to take over the world!
// @author       You
// @match        https://vkvideo.ru/video*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=vkvideo.ru
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';
    window.createDownloadPanel = function createDownloadPanel() {
    const supportedWindow = typeof unsafeWindow === "undefined" ? window : unsafeWindow;
    const playerVars = supportedWindow.videoUrl

    const videoSources = {
      "144p": playerVars.mp4_144,
      "240p": playerVars.mp4_240,
      "360p": playerVars.mp4_360,
      "480p": playerVars.mp4_480,
      "720p": playerVars.mp4_720,
      "1080p": playerVars.mp4_1080,
      "1440p": playerVars.mp4_1440,
      "2160p": playerVars.mp4_2160,
    };

    const label = document.createElement("span");
    label.innerText = "Скачать:";
    label.style.marginRight = "2px";

    const panel = document.createElement("div");
    panel.id = "vkVideoDownloaderPanel";
    panel.style.position = "fixed";
    panel.style.left = "16px";
    panel.style.bottom = "16px";
    panel.style.zIndex = "2147483647";
    panel.style.padding = "4px";
    panel.style.color = "#fff";
    panel.style.backgroundColor = "#07f";
    panel.style.border = "1px solid #fff";
    panel.appendChild(label);
    for (const [quality, url] of Object.entries(videoSources)) {
      if (typeof url !== "undefined") {
        const aTag = document.createElement("a");
        aTag.href = url;
        aTag.innerText = quality;
        aTag.style.margin = "0 2px";
        aTag.style.color = "#fff";
        panel.appendChild(aTag);
      }
    }
    document.body.appendChild(panel)
    return panel;
  }

    // 保存原始的fetch函数
    const originalFetch = window.fetch;

    // 重写fetch函数
    window.fetch = function(...args) {
        return originalFetch.apply(this, args).then(response => {
            // 检查是否为POST请求
            if (args[0].includes("video.getByIds") && args[1] && args[1].method && args[1].method.toUpperCase() === 'POST') {
                // 克隆响应以便读取后不影响正常使用
                const clonedResponse = response.clone();
                // 读取响应体
                clonedResponse.text().then(responseBody => {
                    console.log('=== POST请求响应体监控 ===');
                    console.log('请求URL:', args[0]);
                    console.log('请求方法:', args[1].method);
                    console.log('响应状态:', response.status, response.statusText);
                    console.log('响应体内容:', responseBody);
                    const res = JSON.parse(responseBody)
                    window.videoUrl = res.response.items[0].files
                    createDownloadPanel()
                    console.log('=== 监控结束 ===');
                }).catch(error => {
                    console.error('读取响应体时出错:', error);
                });
            }

            return response;
        });
    };
    console.log('POST请求拦截器已启动');


})();