# 雲馳 · 凌霄古道

[進入遊戲](https://nodeps.github.io/yunchi/)

駕雙馬戰車，與五駕對手穿過十四道牌樓。由朱雀坊出發，經晚照林、松月谷與天河津，直上凌霄殿。全程八里，約 3.2 公里。

![古道上的戰車與龍鳳](preview.jpg)

## 御車

點「揚鞭啟程」或按 Enter 自動催馬。按 W 改為手動。建議使用支援 WebGL 2 的瀏覽器，在手機上可橫屏遊玩。

| 按鍵 | 操作 |
| --- | --- |
| W / S | 催馬、勒馬 |
| A / D | 左右控韁 |
| 空格 | 轉彎時按住回韁蓄勢，鬆開後加速出彎 |
| Shift | 疾馳，沿途拾取金環可蓄力 |
| C / H | 切換鏡頭、隱藏或顯示介面 |
| Esc / R | 暫歇、重回起點 |
| M / F | 聲音、全螢幕 |

出發前拖動畫面可從側面欣賞車馬。計時和路程採遊戲設定，一息為一秒，一里為三百步。

## 本機構建

使用 Node.js 及 npm。遊戲以 Three.js 和 WebGL 2 繪製。執行下列指令即可生成可離線開啟的「云驰.html」。GitHub Pages 從 main 分支的根目錄發布。

```sh
npm ci
npm run build
cp 云驰.html index.html
```

## 圖像和字體

場景、戰車、馬匹和神獸由程式建模。天空、題字、枝葉圖集、樹皮、織錦和牌匾紋樣使用 ImageGen 生成的美術素材。馬善政毛筆楷書及霞鶩文楷 TC 為字體子集，授權文件見 [OFL.txt](art/OFL.txt) 與 [WenKai-OFL.txt](art/WenKai-OFL.txt)。Three.js 的 MIT 授權已包含在頁面中。
