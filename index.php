<?php
// 通貨データと初期レートを読み込み
$currencies = json_decode(file_get_contents('data/currencies.json'), true);
$defaultRates = json_decode(file_get_contents('data/default_rates.json'), true);

// 初期設定
$defaultTopCurrency = 'USD';
$defaultBottomCurrency = 'JPY';
$defaultRate = $defaultRates['rates']['USD_JPY'] ?? 150;
?>
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
    <title>通貨換算電卓</title>

    <!-- PWA メタタグ -->
    <meta name="description" content="シンプルで使いやすい通貨換算電卓アプリ">
    <meta name="theme-color" content="transparent">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
    <meta name="apple-mobile-web-app-title" content="通貨電卓">

    <!-- マニフェスト -->
    <link rel="manifest" href="/public/manifest.json">

    <!-- ファビコン -->
    <link rel="icon" type="image/x-icon" href="public/assets/icons/favicon.ico">
    <link rel="icon" type="image/png" sizes="16x16" href="public/assets/icons/favicon-16.png">
    <link rel="icon" type="image/png" sizes="32x32" href="public/assets/icons/favicon-32.png">
    <link rel="icon" type="image/png" sizes="48x48" href="public/assets/icons/favicon-48.png">
    <link rel="icon" type="image/png" sizes="192x192" href="public/assets/icons/icon-192.png">
    <link rel="apple-touch-icon" href="public/assets/icons/apple-touch-icon.png">

    <link rel="stylesheet" href="public/assets/css/styles.css">
    <script src="https://cdn.jsdelivr.net/npm/decimal.js@10.4.3/decimal.min.js"></script>
</head>
<body>
    <div class="calculator-container">

        <!-- 上段通貨パネル -->
        <div class="currency-panel top-panel" data-panel="top">
            <div class="amount-input-container">
                <div class="currency-selector" id="topCurrencySelector">
                    <span class="currency-code" id="topCurrencyCode"><?= $defaultTopCurrency ?></span>
                    <span class="currency-symbol" id="topCurrencySymbol">$</span>
                </div>
                <input type="text"
                       class="amount-input"
                       id="topAmountInput"
                       placeholder="0"
                       inputmode="decimal">
                <div class="calculation-formula" id="topCalculationFormula" style="display: none;"></div>
            </div>
        </div>


        <!-- 下段通貨パネル -->
        <div class="currency-panel bottom-panel" data-panel="bottom">
            <div class="amount-input-container">
                <div class="currency-selector" id="bottomCurrencySelector">
                    <span class="currency-code" id="bottomCurrencyCode"><?= $defaultBottomCurrency ?></span>
                    <span class="currency-symbol" id="bottomCurrencySymbol">¥</span>
                </div>
                <input type="text"
                       class="amount-input"
                       id="bottomAmountInput"
                       placeholder="0"
                       inputmode="decimal">
                <div class="calculation-formula" id="bottomCalculationFormula" style="display: none;"></div>
            </div>
        </div>

        <!-- 電卓ボタングリッド -->
        <div class="calculator-grid">
            <!-- 第1行 -->
            <button class="calc-btn clear-btn" id="clearBtn">C</button>
            <button class="calc-btn operator-btn" data-op="+/-">+/-</button>
            <button class="calc-btn operator-btn" data-op="÷">÷</button>
            <button class="calc-btn backspace-btn" id="backspaceBtn">⌫</button>

            <!-- 第2行 -->
            <button class="calc-btn number-btn" data-number="7">7</button>
            <button class="calc-btn number-btn" data-number="8">8</button>
            <button class="calc-btn number-btn" data-number="9">9</button>
            <button class="calc-btn operator-btn" data-op="×">×</button>

            <!-- 第3行 -->
            <button class="calc-btn number-btn" data-number="4">4</button>
            <button class="calc-btn number-btn" data-number="5">5</button>
            <button class="calc-btn number-btn" data-number="6">6</button>
            <button class="calc-btn operator-btn" data-op="-">-</button>

            <!-- 第4行 -->
            <button class="calc-btn number-btn" data-number="1">1</button>
            <button class="calc-btn number-btn" data-number="2">2</button>
            <button class="calc-btn number-btn" data-number="3">3</button>
            <button class="calc-btn operator-btn" data-op="+">+</button>

            <!-- 第5行 -->
            <button class="calc-btn number-btn zero-btn" data-number="0">0</button>
            <button class="calc-btn k-btn" id="kBtn">K</button>
            <button class="calc-btn number-btn" data-number=".">.</button>
            <button class="calc-btn equals-btn" id="equalsBtn">=</button>
        </div>
    </div>

    <!-- 通貨選択モーダル -->
    <div class="modal-overlay" id="currencyModal">
        <div class="modal-content">
            <div class="modal-header">
                <h3>通貨を選択</h3>
                <button class="modal-close" id="modalCloseBtn">×</button>
            </div>
            <div class="modal-body">
                <input type="text"
                       id="currencySearch"
                       class="currency-search"
                       placeholder="通貨を検索...">

                <div class="currency-sections">
                    <div class="currency-section">
                        <h4>主要通貨</h4>
                        <div class="currency-list" id="majorCurrencies"></div>
                    </div>

                    <div class="currency-section">
                        <h4>アジア通貨</h4>
                        <div class="currency-list" id="asianCurrencies"></div>
                    </div>

                    <div class="currency-section" id="recentSection" style="display: none;">
                        <h4>最近使用</h4>
                        <div class="currency-list" id="recentCurrencies"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- フローティングメニューボタン -->
    <div class="floating-menu-btn" id="floatingMenuBtn" title="レート入力">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
    </div>

    <!-- レート入力オーバーレイ -->
    <div class="rate-overlay" id="rateOverlay">
        <div class="rate-overlay-content">
            <div class="rate-overlay-header">
                <h3>レート設定</h3>
                <button class="rate-overlay-close" id="rateOverlayClose">×</button>
            </div>
            <div class="rate-overlay-body">
                <div class="rate-input-container">
                    <input type="text"
                           id="rateInput"
                           class="rate-input"
                           value="<?= number_format($defaultRate) ?>"
                           inputmode="numeric">
                    <button id="fetchRateBtn" class="fetch-rate-btn" title="最新レートを取得">↻</button>
                </div>
            </div>
        </div>
    </div>

    <!-- 通知 -->
    <div class="notification" id="notification">
        <span class="notification-message" id="notificationMessage"></span>
        <button class="notification-close" id="notificationClose">×</button>
    </div>

    <script>
        // PHPから JavaScript にデータを渡す
        window.CURRENCY_DATA = <?= json_encode($currencies) ?>;
        window.DEFAULT_RATES = <?= json_encode($defaultRates) ?>;
        window.INITIAL_STATE = {
            topCurrency: '<?= $defaultTopCurrency ?>',
            bottomCurrency: '<?= $defaultBottomCurrency ?>',
            rate: <?= $defaultRate ?>
        };
    </script>
    <script src="public/assets/js/app.js"></script>

    <!-- サービスワーカー登録 -->
    <script>
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('./public/sw.js')
                    .then(registration => {
                        console.log('Service Worker 登録成功:', registration.scope);
                    })
                    .catch(error => {
                        console.log('Service Worker 登録失敗:', error);
                    });
            });
        }
    </script>
</body>
</html>