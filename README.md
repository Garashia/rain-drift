# RAIN DRIFT | 雨街散歩

雨の夜、架空の近未来の街を歩く、戦闘のないオリジナル3Dウォーキングシミュレーター。

- 左スティック / WASD・矢印キー：歩く
- マウス・指で画面をドラッグ：カメラ
- E / 右下ボタン：近くの人と話す・物を調べる
- R / ⟳：カメラリセット
- OPEN の店は近づくと自動ドアが開く。ロード画面なしで入退店可能。
- 記録は同じブラウザに保存。環境音は音符ボタンでオン。

全17の会話・調査対象、6つの内装付き店舗。キャラクター・建物・看板・ノイズテクスチャ・環境音は独自の手続き生成。外部素材やCDNを必要としないWebGL 2ゲーム。実行は GitHub Pages から。

参考にした設計の考え方：CD PROJEKT RED の都市地区解説（立体的な都市・地域ごとの暮らし）、Fullbright の環境を通じた自発的な物語発見。既存ゲームのキャラクター・地形・音源・アートは使用していない。

## v2 — キャラクターアップデート
主人公のオリジナル手描き風フェイステクスチャ（開眼・瞬き・会話）、鼻・頬・顎の立体形状、毛束ごとの曲面ヘア、衣装を新規実装。◎ / V でポートレートカメラを切り替え。足接地のワールド座標保持、2ボーンIK、加減速、足の旋回、上半身のカウンタースイング、視線の追従、呼吸を組み合わせた手続き型歩行。

## v3.0 — 走行・マテリアル
- Shift（PC）／RUN（タッチ）で走行切替。歩行IKに加え、左右40%接地・60%遊脚の走行サイクルと両足が浮く飛行期、加減速・前傾・腕振りを実装。
- 上階の窓に視線方向からボックス内部をレイ交差させるインテリアマッピング。室内照明、壁・床・天井、家具のレイ交差、ガラスのフレネル反射。
- 道路・歩道・木床の高さフィールドで12ステップの視差オクルージョンマッピング（交差点補間）、凹凸法線。
- 金属・樹脂・コンクリート・床について粗さ、フレネル、GGX分布、近接照明を考慮したシェーダー。簡略化した環境反射。
- 発光マスクに対する低解像度の分離型ブラー、ブルーム合成。HUDでは v3.0 表示。
- ベンチや街路家具の衝突、歩道・床の高さ補正、走行時の衝突サブステップ。
- キャッシュ回避用 https://garashia.github.io/rain-drift/v3.html

## v4.0 — 顔・走行フォーム
- 成人女性のオリジナル生成イラストを、立体頭部の顔用UVアルベドとして使用。輪郭・顎・鼻・頬を造形し直し、連続するアーティスト指定法線と補間でポリゴン境界の陰影を解消。目・鼻・口の位置をメッシュのランドマークに合わせる。顔アップでは高密度、通常移動は簡素化した頭部メッシュ。
- 毛束の曲面と頂点色を調整し、髪のシルエットを再設計。瞬き、視線、会話時テクスチャを維持。
- 肩からの腕振り・肘の相対屈曲・手首と手の向き・前傾・腰の上下動と、足の接地34%・遊脚66%・回収・飛行期・踏み出しを再設計。
- 参考：Little, Jones, DeBruine (2011), Facial attractiveness: evolutionary based research, https://pmc.ncbi.nlm.nih.gov/articles/PMC3130383/ （魅力の判断に関する複数の要因と個人差）
- 参考：Junya Motomura (2015), GuiltyGearXrd’s Art Style : The X Factor Between 2D and 3D, https://media.gdcvault.com/gdc2015/presentations/Motomura_Junya_GuiltyGearXrd.pdf （意図的な法線調整）
- 参考：https://www.animeoutline.com/how-to-draw-anime-characters-tutorial/ （アニメ表現ごとの顔比率と表情）
- 新規URL：https://garashia.github.io/rain-drift/v4.html

## v5.0 — 丸顔・都市街区
- 前版の生成画像を貼る方式を廃止し、開眼・瞬き・会話をコードで描画するアニメ調のアルベドと立体の丸顔メッシュに統一。頬・顎の幅、下顔面の長さ、前髪の干渉、衣装の配色を調整。
- 雨路通りの十字路から西の宵灯市場、東の水脈広場に徒歩で移動できる。暖色の低層建物、屋台と行灯、寒色の段状高層棟と光環、道案内、街区別窓パターン・照明・地図、調査対象と住民を追加。旧店舗へのシームレス入退店も維持。
- 調査した公開ソース（考え方のみ参照し、自作の地形・レイアウト・モデル・シェーダーを実装）：
  - Greggman, [cyber-web-city](https://github.com/greggman/cyber-web-city)：[layout.ts](https://github.com/greggman/cyber-web-city/blob/main/src/city/layout.ts) の街区区分、[details.ts](https://github.com/greggman/cyber-web-city/blob/main/src/city/details.ts) の独立した都市細部、[signs.ts](https://github.com/greggman/cyber-web-city/blob/main/src/city/signs.ts) の看板のパレットと配置。
  - jstrait, [City Tour](https://github.com/jstrait/city-tour)：[world_generator.js](https://github.com/jstrait/city-tour/blob/master/src/generators/world_generator.js) の道路・区画・建築の分離、[zoned_block_generator.js](https://github.com/jstrait/city-tour/blob/master/src/generators/zoned_block_generator.js) の街区別密度。
  - photonlines, [Procedural City Generator](https://github.com/photonlines/Procedural-City-Generator)：[procedural.city.generator.js](https://github.com/photonlines/Procedural-City-Generator/blob/master/js/procedural.city.generator.js) の地面と建築用マップの分離。ライセンス明示未確認のためコードも素材も不使用。
- キャッシュ回避URL：https://garashia.github.io/rain-drift/v5.html

## v6.0 — 立体顔モデル・表情・アニメ照明
- Unityちゃんの公式3Dモデル配布ページと Candy Rock Star 公開プロジェクトを調査。モデル本体はFBXで配布されるため、顔形状を生成するコードとしては扱えない。モデル、テクスチャ、アニメーション、シェーダーのコピーは一切行わない。
- [CandyRockStar.fbx.meta](https://github.com/unity3d-jp/unitychan-crs/blob/master/Assets/UnityChan/CandyRockStar/CandyRockStar.fbx.meta) の目と口のメッシュ名、ブレンドシェイプ読み込み設定、[AutoBlink.cs](https://github.com/unity3d-jp/unitychan-crs/blob/master/Assets/UnityChan/Scripts/AutoBlink.cs) の目とまぶたの連動、[FaceUpdate.cs](https://github.com/unity3d-jp/unitychan-crs/blob/master/Assets/UnityChan/Scripts/FaceUpdate.cs) の表情レイヤー、[MTH_A.anim](https://github.com/unity3d-jp/unitychan-crs/blob/master/Assets/UnityChan/FaceAnimation/MTH_A.anim) の口形状のウェイトを確認。
- [Unity Toon Shader](https://github.com/Unity-Technologies/com.unity.toonshader/blob/master/com.unity.toonshader/Runtime/Shaders/UnityToon.shader) と [UCTS_DoubleShadeWithFeather.cginc](https://github.com/Unity-Technologies/com.unity.toonshader/blob/master/com.unity.toonshader/Runtime/Shaders/BuiltIn/UCTS_DoubleShadeWithFeather.cginc) の、法線・複数の陰影色・陰影境界を調整する一般的な手法を参考にした。自作WebGL GLSLでは肌の3段階のソフトな色調、冷色のリムライト、専用眼球シェーダーを使用。
- 丸顔の輪郭、立体の鼻・眼窩・頬を新規に調整。目・まぶた・眉・唇・口腔は別の曲面メッシュ。皮膚テクスチャに目や口は含めず、視線の微動・虹彩模様・キャッチライトは眼球シェーダーで生成。瞬きと発話風の口形状は同一頂点構成の3ターゲットを連続補間する。口動作は音声に同期するリップシンクではない。
- 正面・斜めの顔アップ、瞬き、発話風の口動作、通常視点用の低密度モデルを確認。
- キャッシュ回避URL：https://garashia.github.io/rain-drift/v6.html

## v7.0 — CC0モデル「Vita」を採用
- キャラクター全身を VRoid Project の既成モデル Vita に置換。オリジナル衣装、顔、髪、骨格、表情ターゲットを使用。
- モデル出典：[Vita.vrm / madjin/vrm-samples](https://github.com/madjin/vrm-samples/blob/master/vroid/beta/Vita.vrm)。取得したVRM内の `extensions.VRM.meta` に `licenseName: CC0`、`allowedUserName: Everyone`、`commercialUssageName: Allow` を確認。公式の [VRoidサンプルモデル利用条件](https://vroid.pixiv.help/hc/en-us/articles/4402614652569-Do-VRoid-Studio-s-sample-models-come-with-conditions-of-use) も参照。
- モデルの頂点・UV・骨ウェイトを量子化、テクスチャをWebPとし、必要な瞬きと口形状を抽出。約14MBのVRMから約0.585MBのGPU描画用gzipデータに再パック。元の造形・テクスチャ・ライセンスを維持。クレジットはゲーム内操作説明にも表示。
- 自作のWebGL2 GPUスキニング、骨格テクスチャによる155ボーン変換、既存の脚IKからモデルへのリターゲット、腕振り、前傾、頭部追従、瞬き・発話風のモーフ、夜景シェーダーと濡れた路面の反射パスを統合。
- モデル読込に失敗した場合は明示の上で前版の自作モデルを表示。スマホ相当390×844と正面・斜め・通常視点・走行をテスト。モデルの衣装・配色はVitaのもの。歩行・走行アニメーションはモーションキャプチャではなく自作手続き型。
- キャッシュ回避URL：https://garashia.github.io/rain-drift/v7.html

## v8.0 — 雨街中央駅・17形式
- 北側に曲面の大屋根（約52m幅・90m長）、6線・7本の歩行可能なホーム、コンコース、時計、案内板を追加。街からロードなしで入場可能。操作説明の「中央駅へ移動」からも散歩できる。
- 普通列車3形式、特急14形式、計17形式。形状・窓・車高・配色・灯火を変えたオリジナル3両編成。4線は普通、2線は特急。異なる時刻に入線・停車・折り返しを繰り返す。駅内の「発着案内」で各線の車両・状態・形式一覧を確認できる。線路への進入不可。乗車・運転は未実装。
- マンチェスター・ピカデリーの大規模な列車庫とヴィクトリア駅の弧状屋根を設計の参考にし、駅舎・車両とも自作。実在の駅・車両の再現ではない。参考：[Manchester Piccadilly Station](https://www.networkrail.co.uk/communities/passengers/our-stations/manchester-piccadilly/)、[Manchester Victoria Station](https://www.networkrail.co.uk/communities/passengers/our-stations/manchester-victoria/)。
- 車両モデルはGPUに一度転送し、移動位置だけをシェーダーのuniformで更新。既存の夜景・路面反射・Vitaモデルを維持。
- キャッシュ回避URL：https://garashia.github.io/rain-drift/v8.html

## v9.0 — 車両内装・希少編成・衝突演出
- 既存17形式に架空の激レア特急「月の冠・深海彗星・白夜鳳凰」を追加し全20形式。特急枠のスケジュールごとに約3%（3形式それぞれ約1%）で希少編成が選ばれる。4普通線・2特急線は維持。各形式に固有の架空の行き先を割り当て、車両の側面に近づいて調べると形式・行き先・番線を確認できる。ライブ発着案内にも行き先を掲載。
- 車体ローカル座標に固定した塗装・ブラシ金属・パネル継ぎ目・下部の汚れテクスチャ、UVマッピングの通気口・窓枠を追加。窓はGPUでレイと箱状車室の交点を計算するインテリアマッピング（座席・背もたれ・荷物棚・対面窓と照明、視線角によるガラス反射）。実際に乗車できる車内メッシュではない。
- 架空のゲーム内では線路に入れ、移動中の列車との接触を判定すると横方向へ吹き飛び、回転、プラットフォーム付近に着地、短い転倒状態、着地点で自動起き上がり（約3秒）。非グロテスクでダメージ・死亡なし。停止中の列車本体は通過不可。現実の鉄道では線路に立ち入らないこと。
- Vitaの事前読み込み中はキャラクターを表示しない。読込成功後にVitaを表示し、失敗した場合のみ旧モデルを表示して明示する。
- キャッシュ回避URL：https://garashia.github.io/rain-drift/v9.html

## v10.0 — 駅入口・発券・改札・高床ホーム
- 中央駅を「駅入口 → 発着案内・券売ホール → 自動改札 → 改札内のスロープ → 6線7ホーム」に再構成。券売機の前で「発券」を選ぶと無料の構内見学券を入手し、7通路の自動改札から入場できる。入場券は同一プレイ中有効。出場は自由。実際の料金・乗車券販売はない。
- 線路床0.06m、ホーム1.05m（差約99cm）。ホーム端の黄色い帯から線路へ直接移動できない。架空のゲーム内の専用階段を6か所配置し、6段の高さに合わせて歩行・足元・カメラを更新。コンコースから線路へ直接下りることも不可。
- 車両接触時の非グロテスクな転倒演出は、線路上のみ発生。乗車機能なし。実際の鉄道施設では線路に立ち入らないこと。
- RUNの最大走行速度を4.25m/sから7.0m/sに変更、走行周期も調整。
- キャッシュ回避URL：https://garashia.github.io/rain-drift/v10.html

## v11.0 — 立体ターミナル・階別構内図
- 駅の構造を確認した資料：[JR東日本 新宿駅構内図](https://www.jreast.co.jp/estation/stations/866.html)（B1F・1F・2F・立体図、複数の路線別ホーム）、[JR東日本 渋谷駅構内図](https://www.jreast.co.jp/estation/stations/808.html)（1F–3F）、[東京メトロ 渋谷駅構内図](https://www.tokyometro.jp/station/shibuya/yardmap/index_print.html)（地下の出入口案内）。現実の地図・図版・座標・路線は転載せず、立体動線の参考にした。
- OSS参考：[maplibre-gl-indoorequal](https://github.com/indoorequal/maplibre-gl-indoorequal) の階層セレクター・GeoJSON表示の考え方、[OSM Indoor Simple Indoor Tagging](https://wiki.openstreetmap.org/wiki/Indoor%3D) の階・部屋・通路・階段・ホームの区分。外部コード・タイル・画像は使用せず、独自のレベル・矩形面・区画・POIデータから地図を生成。
- B1F：東西地下通路、中央広場、地下商店街、雨音ギャラリー、夜光ラウンジ。改札外にある東西の昇降機から上下移動。地下は地上と異なる高さ(-4.2m)で別描画バッチを使用。
- 1F：既存の南口・券売機・改札、6線7ホーム、階段限定の線路アクセス、20形式の列車を維持。改札内に2Fへ歩いて上がる連絡階段（32段）と東昇降機を追加。
- 2F：高さ6.4mの展望コンコース、東西回廊、展望ブリッジ、北連絡ブリッジ。立体的に線路を横断できる。改札内からのみアクセス。昇降機は短い暗転で階を切り替える（かごの上下移動アニメーションは省略）。ホーム階以外には列車との接触判定なし。
- 構内図ボタン：B1F・1F・2F切替、現在地矢印、改札・券売機・階段・昇降機・施設、1Fは列車位置を描画。ミニマップも現在の階に合わせる。迷路型の表示領域は実際の歩行可能判定・メッシュの共通データを投影。経路探索までは未実装。
- キャッシュ回避URL：https://garashia.github.io/rain-drift/v11.html

## 制作について / AI-generated project

本プロジェクトは、Garashia の指示に基づき、ChatGPT（OpenAI）が生成・実装しました。

This project was generated and developed by ChatGPT (OpenAI) following Garashia's directions.
