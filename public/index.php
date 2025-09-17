<?php
// 通貨データと初期レートを読み込み
$currencies = json_decode(file_get_contents('../data/currencies.json'), true);
$defaultRates = json_decode(file_get_contents('../data/default_rates.json'), true);

// 初期設定
$defaultTopCurrency = 'USD';
$defaultBottomCurrency = 'JPY';
$defaultRate = $defaultRates['rates']['USD_JPY'] ?? 150;
?>
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>通貨換算電卓</title>
    <link rel="stylesheet" href="assets/css/styles.css">
    <script src="https://cdn.jsdelivr.net/npm/decimal.js@10.4.3/decimal.min.js"></script>
</head>
<body>
    <div class="calculator-container">
        <div class="header">
            <h1>通貨換算電卓</h1>
        </div>

        <!-- 上段通貨パネル -->
        <div class="currency-panel top-panel" data-panel="top">
            <div class="currency-selector" id="topCurrencySelector">
                <span class="currency-code" id="topCurrencyCode"><?= $defaultTopCurrency ?></span>
                <span class="currency-symbol" id="topCurrencySymbol">$</span>
            </div>
            <input type="text"
                   class="amount-input"
                   id="topAmountInput"
                   placeholder="0"
                   inputmode="decimal">
        </div>

        <!-- レート行 -->
        <div class="rate-row">
            <span class="rate-label">1 <span id="rateTopCurrency"><?= $defaultTopCurrency ?></span> = </span>
            <input type="text"
                   id="rateInput"
                   class="rate-input"
                   value="<?= number_format($defaultRate) ?>"
                   inputmode="numeric">
            <span class="rate-label"><span id="rateBottomCurrency"><?= $defaultBottomCurrency ?></span></span>
            <button id="fetchRateBtn" class="fetch-rate-btn" title="最新レートを取得">↻</button>
        </div>

        <!-- 下段通貨パネル -->
        <div class="currency-panel bottom-panel" data-panel="bottom">
            <div class="currency-selector" id="bottomCurrencySelector">
                <span class="currency-code" id="bottomCurrencyCode"><?= $defaultBottomCurrency ?></span>
                <span class="currency-symbol" id="bottomCurrencySymbol">¥</span>
            </div>
            <input type="text"
                   class="amount-input"
                   id="bottomAmountInput"
                   placeholder="0"
                   inputmode="decimal">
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
    <script src="assets/js/app.js"></script>
</body>
</html>