// 通貨換算電卓アプリケーション
class CurrencyCalculatorApp {
    constructor() {
        this.currencies = window.CURRENCY_DATA.currencies;
        this.categories = window.CURRENCY_DATA.categories;
        this.defaultRates = window.DEFAULT_RATES.rates;

        this.state = {
            topCurrency: window.INITIAL_STATE.topCurrency,
            bottomCurrency: window.INITIAL_STATE.bottomCurrency,
            rate: window.INITIAL_STATE.rate,
            topAmount: '',
            bottomAmount: '',
            activePanel: 'top',
            calculatorState: new CalculatorState(),
            recentCurrencies: [],
            clearMode: 'C',
            isRateMode: false,
            lastCalculation: '' // 最後の計算式を保存
        };

        this.converter = new CurrencyConverter(this.state.rate);
        this.calculator = new Calculator();
        this.stateManager = new StateManager('currency-calculator-state');
        this.inputHandler = new InputHandler(this);
        this.notification = new NotificationManager();

        this.currentModalPanel = null;
        this.isMobile = this.detectMobile();
    }

    detectMobile() {
        const userAgent = navigator.userAgent;
        return /iPhone|iPad|iPod|Android/i.test(userAgent);
    }

    init() {
        this.loadState();
        this.setupEventListeners();
        this.populateCurrencyModal();
        this.updateDisplay();
        this.updateClearButton();
        this.setupMobileKeyboardDisable();
    }

    setupMobileKeyboardDisable() {
        if (this.isMobile) {
            const amountInputs = document.querySelectorAll('.amount-input');
            amountInputs.forEach(input => {
                input.setAttribute('readonly', true);
                input.setAttribute('inputmode', 'none');
                input.style.caretColor = 'transparent';
            });

            const rateInput = document.getElementById('rateInput');
            rateInput.setAttribute('readonly', true);
            rateInput.setAttribute('inputmode', 'none');
            rateInput.style.caretColor = 'transparent';

            // 初期状態で通貨検索フィールドをキーボード無効化
            const currencySearch = document.getElementById('currencySearch');
            currencySearch.setAttribute('readonly', true);
            currencySearch.setAttribute('inputmode', 'none');
            currencySearch.style.caretColor = 'transparent';
        }
    }

    setupEventListeners() {
        // 通貨選択ボタン
        document.getElementById('topCurrencySelector').addEventListener('click', () => {
            this.showCurrencyModal('top');
        });

        document.getElementById('bottomCurrencySelector').addEventListener('click', () => {
            this.showCurrencyModal('bottom');
        });

        // 金額入力フィールド
        document.getElementById('topAmountInput').addEventListener('input', (e) => {
            if (!this.isMobile) {
                this.handleAmountInput('top', e.target.value);
            }
        });

        document.getElementById('topAmountInput').addEventListener('focus', () => {
            this.state.activePanel = 'top';
            this.updatePanelFocus();
            this.calculator.reset();
        });

        document.getElementById('topAmountInput').addEventListener('click', () => {
            if (this.isMobile) {
                this.state.activePanel = 'top';
                this.updatePanelFocus();
                this.calculator.reset();
            }
        });

        document.getElementById('topAmountInput').addEventListener('keydown', (e) => {
            if (!this.isMobile) {
                this.handleInputKeydown(e, 'top');
            }
        });

        document.getElementById('bottomAmountInput').addEventListener('input', (e) => {
            if (!this.isMobile) {
                this.handleAmountInput('bottom', e.target.value);
            }
        });

        document.getElementById('bottomAmountInput').addEventListener('focus', () => {
            this.state.activePanel = 'bottom';
            this.updatePanelFocus();
            this.calculator.reset();
        });

        document.getElementById('bottomAmountInput').addEventListener('click', () => {
            if (this.isMobile) {
                this.state.activePanel = 'bottom';
                this.updatePanelFocus();
                this.calculator.reset();
            }
        });

        document.getElementById('bottomAmountInput').addEventListener('keydown', (e) => {
            if (!this.isMobile) {
                this.handleInputKeydown(e, 'bottom');
            }
        });

        // レート入力
        document.getElementById('rateInput').addEventListener('input', (e) => {
            this.handleRateInput(e.target.value);
        });

        // レート入力フィールドのキーダウンイベント（数値のみ許可）
        document.getElementById('rateInput').addEventListener('keydown', (e) => {
            this.handleRateInputKeydown(e);
        });

        // 最新レート取得ボタン
        document.getElementById('fetchRateBtn').addEventListener('click', () => {
            this.fetchLatestRate();
        });

        // モーダル関連
        document.getElementById('modalCloseBtn').addEventListener('click', () => {
            this.hideCurrencyModal();
        });

        document.getElementById('currencyModal').addEventListener('click', (e) => {
            if (e.target.id === 'currencyModal') {
                this.hideCurrencyModal();
            }
        });

        // 通貨検索
        document.getElementById('currencySearch').addEventListener('input', (e) => {
            this.filterCurrencies(e.target.value);
        });

        // 通知クローズ
        document.getElementById('notificationClose').addEventListener('click', () => {
            this.notification.hide();
        });

        // フローティングメニューボタン
        document.getElementById('floatingMenuBtn').addEventListener('click', () => {
            this.showRateOverlay();
        });

        // レートオーバーレイ関連
        document.getElementById('rateOverlayClose').addEventListener('click', () => {
            this.hideRateOverlay();
        });

        document.getElementById('rateOverlay').addEventListener('click', (e) => {
            if (e.target.id === 'rateOverlay') {
                this.hideRateOverlay();
            }
        });
    }

    handleAmountInput(panel, value) {
        const formattedValue = NumberFormatter.formatInput(value);
        const numericValue = NumberFormatter.parseFromFormatted(formattedValue);

        if (panel === 'top') {
            this.state.topAmount = formattedValue;
            document.getElementById('topAmountInput').value = formattedValue;

            if (!isNaN(numericValue)) {
                const converted = this.converter.convertTopToBottom(numericValue);
                this.state.bottomAmount = NumberFormatter.formatWithSeparators(converted, this.getBottomCurrencyDecimals(), true);
                document.getElementById('bottomAmountInput').value = this.state.bottomAmount;
            } else {
                this.state.bottomAmount = '';
                document.getElementById('bottomAmountInput').value = '';
            }
        } else {
            this.state.bottomAmount = formattedValue;
            document.getElementById('bottomAmountInput').value = formattedValue;

            if (!isNaN(numericValue)) {
                const converted = this.converter.convertBottomToTop(numericValue);
                this.state.topAmount = NumberFormatter.formatWithSeparators(converted, this.getTopCurrencyDecimals(), true);
                document.getElementById('topAmountInput').value = this.state.topAmount;
            } else {
                this.state.topAmount = '';
                document.getElementById('topAmountInput').value = '';
            }
        }

        this.state.activePanel = panel;
        this.updatePanelFocus();
        this.saveState();
    }

    handleInputKeydown(event, panel) {
        const key = event.key;

        // 許可するキー：数字、小数点、Backspace、Delete、Arrow keys、Tab
        const allowedKeys = [
            'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab',
            'Home', 'End', 'Enter'
        ];

        // 数字キー（0-9）
        if (/^[0-9]$/.test(key)) {
            return; // 通常の入力を許可
        }

        // 小数点
        if (key === '.') {
            const currentValue = event.target.value;
            if (currentValue.includes('.')) {
                event.preventDefault(); // 既に小数点がある場合は入力を拒否
            }
            return;
        }

        // 許可されたキー
        if (allowedKeys.includes(key)) {
            return;
        }

        // Ctrl/Cmd キーの組み合わせ（コピー、ペースト等）
        if (event.ctrlKey || event.metaKey) {
            return;
        }

        // その他のキーは拒否
        event.preventDefault();
    }

    handleRateInput(value) {
        const cleanValue = value.replace(/[^\d]/g, '');
        const numericValue = parseInt(cleanValue) || 0;
        const correctedRate = Math.max(1, numericValue);

        if (correctedRate !== numericValue && numericValue !== 0) {
            this.notification.show(`レートを ${correctedRate} に修正しました`, 'warning');
        }

        this.state.rate = correctedRate;
        this.converter.setRate(correctedRate);

        // レート入力フィールドのみ更新（フォーマット付き）
        const rateInput = document.getElementById('rateInput');
        const currentCursorPosition = rateInput.selectionStart;
        const formattedRate = NumberFormatter.formatWithSeparators(correctedRate, this.getRateDecimals(correctedRate));

        // 常に桁区切り付きでフォーマットを適用
        rateInput.value = formattedRate;

        // 金額の再換算は最小限に抑制
        if (this.state.topAmount || this.state.bottomAmount) {
            this.recalculateAmounts();
        }

        this.saveState();
    }

    handleMobileRateInput(value) {
        let currentValue = NumberFormatter.parseFromFormatted(document.getElementById('rateInput').value);

        if (value === '⌫') {
            const stringValue = String(currentValue);
            if (stringValue.length > 1) {
                currentValue = Math.floor(currentValue / 10);
            } else {
                currentValue = 0;
            }
        } else if (value === 'C') {
            currentValue = 0;
        } else if (/^\d$/.test(value)) {
            if (currentValue === 0) {
                currentValue = parseInt(value);
            } else {
                currentValue = currentValue * 10 + parseInt(value);
            }
        }

        this.handleRateInput(String(currentValue));
    }

    handleRateInputKeydown(event) {
        const key = event.key;

        // 許可するキー：数字、Backspace、Delete、Arrow keys、Tab
        const allowedKeys = [
            'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab',
            'Home', 'End', 'Enter'
        ];

        // 数字キー（0-9）
        if (/^[0-9]$/.test(key)) {
            return; // 通常の入力を許可
        }

        // 許可されたキー
        if (allowedKeys.includes(key)) {
            return;
        }

        // Ctrl/Cmd キーの組み合わせ（コピー、ペースト等）
        if (event.ctrlKey || event.metaKey) {
            return;
        }

        // その他のキーは拒否
        event.preventDefault();
    }

    handleInput(value) {
        if (this.isMobile && this.state.isRateMode) {
            this.handleMobileRateInput(value);
            return;
        }

        if (this.calculator.hasError) {
            return;
        }

        // 新しい入力が始まったら計算式を非表示にする
        if (this.calculator.waitingForOperand) {
            this.hideCalculationFormula();
        }

        const result = this.calculator.input(value);
        this.updateActiveAmountDisplay(result);
        this.recalculateAmounts();
    }

    handleOperation(operation) {
        if (this.isMobile && this.state.isRateMode) {
            if (operation === 'C' || operation === 'AC' || operation === '⌫') {
                this.handleMobileRateInput(operation);
            }
            return;
        }

        if (this.calculator.hasError && operation !== 'C' && operation !== 'AC') {
            return;
        }

        if (operation === 'C' || operation === 'AC') {
            this.handleClear();
            return;
        }

        if (operation === '=') {
            // 計算式を保存
            if (this.calculator.operand !== null && this.calculator.operator) {
                const currentDisplay = this.calculator.display;
                this.state.lastCalculation = `${this.calculator.operand} ${this.calculator.operator} ${currentDisplay}`;
            }

            const result = this.calculator.equals();
            this.updateActiveAmountDisplay(result);
            this.showCalculationFormula();
            this.recalculateAmounts();
            this.resetClearMode();
        } else if (operation === '+/-') {
            const result = this.calculator.toggleSign();
            this.updateActiveAmountDisplay(result);
            this.recalculateAmounts();
        } else if (operation === '⌫') {
            const result = this.calculator.backspace();
            this.updateActiveAmountDisplay(result);
            this.recalculateAmounts();
            this.resetClearMode();
        } else {
            const result = this.calculator.operation(operation);
            this.updateActiveAmountDisplay(result);
            this.resetClearMode();
        }
    }

    handleKButton() {
        if (this.isMobile && this.state.isRateMode) {
            return;
        }

        if (this.calculator.hasError) {
            return;
        }

        const result = this.calculator.addThreeZeros();
        this.updateActiveAmountDisplay(result);
        this.recalculateAmounts();
    }

    handleClear() {
        if (this.state.clearMode === 'C') {
            // エントリクリア
            const result = this.calculator.clear();
            this.updateActiveAmountDisplay(result);
            this.hideCalculationFormula();
            this.recalculateAmounts();
            this.state.clearMode = 'AC';
            this.updateClearButton();

            // 2秒後に自動的にCモードに戻す
            setTimeout(() => {
                if (this.state.clearMode === 'AC') {
                    this.resetClearMode();
                }
            }, 2000);
        } else {
            // オールクリア
            this.calculator.allClear();
            this.state.topAmount = '';
            this.state.bottomAmount = '';
            document.getElementById('topAmountInput').value = '';
            document.getElementById('bottomAmountInput').value = '';
            this.hideCalculationFormula();
            this.resetClearMode();
        }
    }

    resetClearMode() {
        this.state.clearMode = 'C';
        this.updateClearButton();
    }

    updateClearButton() {
        document.getElementById('clearBtn').textContent = this.state.clearMode;
    }

    showCalculationFormula() {
        if (this.state.lastCalculation) {
            const formulaElementId = this.state.activePanel === 'top' ? 'topCalculationFormula' : 'bottomCalculationFormula';
            const formulaElement = document.getElementById(formulaElementId);
            formulaElement.textContent = this.state.lastCalculation;
            formulaElement.style.display = 'block';

            // 他のパネルの計算式は非表示にする
            const otherFormulaElementId = this.state.activePanel === 'top' ? 'bottomCalculationFormula' : 'topCalculationFormula';
            document.getElementById(otherFormulaElementId).style.display = 'none';
        }
    }

    hideCalculationFormula() {
        document.getElementById('topCalculationFormula').style.display = 'none';
        document.getElementById('bottomCalculationFormula').style.display = 'none';
        this.state.lastCalculation = '';
    }

    updateActiveAmountDisplay(value) {
        // 入力値を桁区切り付きで表示
        const numericValue = parseFloat(value);
        let displayValue = isNaN(numericValue) ? String(value) :
            NumberFormatter.formatWithSeparators(numericValue, 8, false);

        // 計算中の場合は演算子も表示
        if (this.calculator.operator && !this.calculator.waitingForOperand) {
            displayValue = `${this.calculator.operand} ${this.calculator.operator} ${displayValue}`;
        } else if (this.calculator.operator && this.calculator.waitingForOperand) {
            displayValue = `${this.calculator.operand} ${this.calculator.operator}`;
        }

        if (this.state.activePanel === 'top') {
            this.state.topAmount = displayValue;
            document.getElementById('topAmountInput').value = displayValue;
        } else {
            this.state.bottomAmount = displayValue;
            document.getElementById('bottomAmountInput').value = displayValue;
        }
    }

    recalculateAmounts() {
        const activeInput = this.state.activePanel === 'top' ?
            document.getElementById('topAmountInput') :
            document.getElementById('bottomAmountInput');

        const activeValue = NumberFormatter.parseFromFormatted(activeInput.value);

        if (!isNaN(activeValue)) {
            if (this.state.activePanel === 'top') {
                const converted = this.converter.convertTopToBottom(activeValue);
                this.state.bottomAmount = NumberFormatter.formatWithSeparators(converted, this.getBottomCurrencyDecimals(), true);
                document.getElementById('bottomAmountInput').value = this.state.bottomAmount;
            } else {
                const converted = this.converter.convertBottomToTop(activeValue);
                this.state.topAmount = NumberFormatter.formatWithSeparators(converted, this.getTopCurrencyDecimals(), true);
                document.getElementById('topAmountInput').value = this.state.topAmount;
            }
        }
    }

    switchCurrency(panel, currencyCode) {
        const currency = this.currencies.find(c => c.code === currencyCode);
        if (!currency) return;

        if (panel === 'top') {
            this.state.topCurrency = currencyCode;
            document.getElementById('topCurrencyCode').textContent = currencyCode;
            document.getElementById('topCurrencySymbol').textContent = currency.symbol;
        } else {
            this.state.bottomCurrency = currencyCode;
            document.getElementById('bottomCurrencyCode').textContent = currencyCode;
            document.getElementById('bottomCurrencySymbol').textContent = currency.symbol;
        }

        // 最近使用通貨リストに追加
        this.addToRecentCurrencies(currencyCode);

        // 同じ通貨の場合はレートを1に設定
        if (this.state.topCurrency === this.state.bottomCurrency) {
            this.state.rate = 1;
            this.converter.setRate(1);
            document.getElementById('rateInput').value = '1';
        } else {
            // デフォルトレートを適用
            this.updateRateForCurrencyPair();
        }

        this.recalculateAmounts();
        this.saveState();
    }

    updateRateForCurrencyPair() {
        const rateKey = `${this.state.topCurrency}_${this.state.bottomCurrency}`;
        const reverseRateKey = `${this.state.bottomCurrency}_${this.state.topCurrency}`;

        let newRate = 1;

        if (this.defaultRates[rateKey]) {
            newRate = this.defaultRates[rateKey];
        } else if (this.defaultRates[reverseRateKey]) {
            newRate = 1 / this.defaultRates[reverseRateKey];
        }

        this.state.rate = newRate;
        this.converter.setRate(newRate);
        document.getElementById('rateInput').value = NumberFormatter.formatWithSeparators(newRate, this.getRateDecimals(newRate));
    }

    addToRecentCurrencies(currencyCode) {
        const recentIndex = this.state.recentCurrencies.indexOf(currencyCode);
        if (recentIndex > -1) {
            this.state.recentCurrencies.splice(recentIndex, 1);
        }
        this.state.recentCurrencies.unshift(currencyCode);
        this.state.recentCurrencies = this.state.recentCurrencies.slice(0, 8);
    }

    showCurrencyModal(panel) {
        this.currentModalPanel = panel;
        document.getElementById('currencyModal').style.display = 'flex';

        const currencySearch = document.getElementById('currencySearch');
        currencySearch.value = '';

        // モバイル環境では通貨選択時のみキーボードを有効化
        if (this.isMobile) {
            currencySearch.removeAttribute('readonly');
            currencySearch.setAttribute('inputmode', 'text');
            currencySearch.style.caretColor = 'auto';
        }

        currencySearch.focus();
        this.populateCurrencyModal();
    }

    hideCurrencyModal() {
        document.getElementById('currencyModal').style.display = 'none';

        // モバイル環境では通貨選択終了時にキーボードを再び無効化
        if (this.isMobile) {
            const currencySearch = document.getElementById('currencySearch');
            currencySearch.setAttribute('readonly', true);
            currencySearch.setAttribute('inputmode', 'none');
            currencySearch.style.caretColor = 'transparent';
        }

        this.currentModalPanel = null;
    }

    showRateOverlay() {
        document.getElementById('rateOverlay').style.display = 'flex';

        // モバイル環境でもレート入力時はキーボードを有効化
        if (this.isMobile) {
            const rateInput = document.getElementById('rateInput');
            rateInput.removeAttribute('readonly');
            rateInput.setAttribute('inputmode', 'numeric');
            rateInput.style.caretColor = 'auto';
        }

        document.getElementById('rateInput').focus();
        this.state.isRateMode = true;
    }

    hideRateOverlay() {
        document.getElementById('rateOverlay').style.display = 'none';

        // モバイル環境ではレートオーバーレイ終了時にキーボードを再び無効化
        if (this.isMobile) {
            const rateInput = document.getElementById('rateInput');
            rateInput.setAttribute('readonly', true);
            rateInput.setAttribute('inputmode', 'none');
            rateInput.style.caretColor = 'transparent';
        }

        this.state.isRateMode = false;
    }

    populateCurrencyModal() {
        this.populateCurrencySection('majorCurrencies', this.categories.major);
        this.populateCurrencySection('asianCurrencies', this.categories.asian);

        if (this.state.recentCurrencies.length > 0) {
            document.getElementById('recentSection').style.display = 'block';
            this.populateCurrencySection('recentCurrencies', this.state.recentCurrencies);
        }
    }

    populateCurrencySection(elementId, currencyCodes) {
        const container = document.getElementById(elementId);
        container.innerHTML = '';

        currencyCodes.forEach(code => {
            const currency = this.currencies.find(c => c.code === code);
            if (currency) {
                const button = document.createElement('button');
                button.className = 'currency-option';
                button.innerHTML = `
                    <span class="currency-info">
                        <span class="currency-code">${currency.code}</span>
                        <span class="currency-symbol">${currency.symbol}</span>
                    </span>
                    <span class="currency-name">${currency.name}</span>
                `;
                button.addEventListener('click', () => {
                    this.switchCurrency(this.currentModalPanel, currency.code);
                    this.hideCurrencyModal();
                });
                container.appendChild(button);
            }
        });
    }

    filterCurrencies(searchTerm) {
        const filtered = this.currencies.filter(currency =>
            currency.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
            currency.name.toLowerCase().includes(searchTerm.toLowerCase())
        );

        const container = document.getElementById('majorCurrencies');
        container.innerHTML = '';

        filtered.forEach(currency => {
            const button = document.createElement('button');
            button.className = 'currency-option';
            button.innerHTML = `
                <span class="currency-info">
                    <span class="currency-code">${currency.code}</span>
                    <span class="currency-symbol">${currency.symbol}</span>
                </span>
                <span class="currency-name">${currency.name}</span>
            `;
            button.addEventListener('click', () => {
                this.switchCurrency(this.currentModalPanel, currency.code);
                this.hideCurrencyModal();
            });
            container.appendChild(button);
        });

        // 検索中は他のセクションを非表示
        document.getElementById('asianCurrencies').parentElement.style.display = searchTerm ? 'none' : 'block';
        document.getElementById('recentSection').style.display = searchTerm ? 'none' : 'block';
    }

    updatePanelFocus() {
        document.querySelectorAll('.currency-panel').forEach(panel => {
            panel.classList.remove('active');
        });

        const activePanel = document.querySelector(`[data-panel="${this.state.activePanel}"]`);
        if (activePanel) {
            activePanel.classList.add('active');
        }
    }

    updateDisplay() {
        // 通貨表示更新
        const topCurrency = this.currencies.find(c => c.code === this.state.topCurrency);
        const bottomCurrency = this.currencies.find(c => c.code === this.state.bottomCurrency);

        if (topCurrency) {
            document.getElementById('topCurrencyCode').textContent = topCurrency.code;
            document.getElementById('topCurrencySymbol').textContent = topCurrency.symbol;
        }

        if (bottomCurrency) {
            document.getElementById('bottomCurrencyCode').textContent = bottomCurrency.code;
            document.getElementById('bottomCurrencySymbol').textContent = bottomCurrency.symbol;
        }

        // レート表示更新
        document.getElementById('rateInput').value = NumberFormatter.formatWithSeparators(this.state.rate, this.getRateDecimals(this.state.rate));

        // 金額表示更新
        document.getElementById('topAmountInput').value = this.state.topAmount;
        document.getElementById('bottomAmountInput').value = this.state.bottomAmount;

        this.updatePanelFocus();
    }

    getTopCurrencyDecimals() {
        const currency = this.currencies.find(c => c.code === this.state.topCurrency);
        return currency ? currency.decimals : 2;
    }

    getBottomCurrencyDecimals() {
        const currency = this.currencies.find(c => c.code === this.state.bottomCurrency);
        return currency ? currency.decimals : 2;
    }

    getRateDecimals(rate) {
        // レートが1未満の場合は適切な小数点桁数を返す
        if (rate < 0.001) return 6;
        if (rate < 0.01) return 4;
        if (rate < 0.1) return 3;
        if (rate < 1) return 4;
        return 0;
    }

    async fetchLatestRate() {
        try {
            // 実装は任意機能として後で追加
            this.notification.show('最新レート取得機能は今後実装予定です', 'info');
        } catch (error) {
            this.notification.show('レートの取得に失敗しました', 'error');
        }
    }

    saveState() {
        this.stateManager.save(this.state);
    }

    loadState() {
        const savedState = this.stateManager.load();
        if (savedState) {
            this.state = { ...this.state, ...savedState };
            this.converter.setRate(this.state.rate);
        }
    }
}

// 通貨換算器クラス
class CurrencyConverter {
    constructor(rate) {
        this.rate = rate;
    }

    convertTopToBottom(amount) {
        return new Decimal(amount).mul(this.rate).toNumber();
    }

    convertBottomToTop(amount) {
        return new Decimal(amount).div(this.rate).toNumber();
    }

    setRate(rate) {
        this.rate = Math.abs(rate);
    }
}

// 電卓クラス
class Calculator {
    constructor() {
        this.reset();
    }

    reset() {
        this.display = '0';
        this.operand = null;
        this.operator = null;
        this.waitingForOperand = false;
        this.hasError = false;
    }

    input(digit) {
        if (this.hasError) return this.display;

        if (digit === '.') {
            if (this.display.indexOf('.') === -1) {
                this.display = this.waitingForOperand ? '0.' : this.display + '.';
                this.waitingForOperand = false;
            }
        } else {
            if (this.waitingForOperand) {
                this.display = String(digit);
                this.waitingForOperand = false;
            } else {
                this.display = this.display === '0' ? String(digit) : this.display + digit;
            }
        }

        return this.display;
    }

    operation(nextOperator) {
        const inputValue = parseFloat(this.display);

        if (this.operand === null) {
            this.operand = inputValue;
        } else if (this.operator) {
            const currentValue = this.operand || 0;
            const newValue = this.calculate(currentValue, inputValue, this.operator);

            if (newValue === null) {
                this.hasError = true;
                return 'Error';
            }

            this.display = String(newValue);
            this.operand = newValue;
        }

        this.waitingForOperand = true;
        this.operator = nextOperator;
        return this.display;
    }

    calculate(firstOperand, secondOperand, operator) {
        try {
            const first = new Decimal(firstOperand);
            const second = new Decimal(secondOperand);

            switch (operator) {
                case '+':
                    return first.plus(second).toNumber();
                case '-':
                    return first.minus(second).toNumber();
                case '×':
                    return first.mul(second).toNumber();
                case '÷':
                    if (second.equals(0)) return null;
                    return first.div(second).toNumber();
                default:
                    return secondOperand;
            }
        } catch (error) {
            return null;
        }
    }

    equals() {
        const inputValue = parseFloat(this.display);

        if (this.operand !== null && this.operator) {
            const newValue = this.calculate(this.operand, inputValue, this.operator);

            if (newValue === null) {
                this.hasError = true;
                return 'Error';
            }

            this.display = String(newValue);
            this.operand = null;
            this.operator = null;
            this.waitingForOperand = true;
        }

        return this.display;
    }

    clear() {
        this.display = '0';
        this.waitingForOperand = false;
        return this.display;
    }

    allClear() {
        this.reset();
        return this.display;
    }

    backspace() {
        if (this.hasError) return this.display;

        if (this.display.length > 1) {
            this.display = this.display.slice(0, -1);
        } else {
            this.display = '0';
        }
        return this.display;
    }

    toggleSign() {
        if (this.hasError) return this.display;

        const value = parseFloat(this.display);
        this.display = String(-value);
        return this.display;
    }

    addThreeZeros() {
        if (this.hasError) return this.display;

        if (this.display === '0') {
            this.display = '1000';
        } else if (this.display.includes('.')) {
            // 小数点がある場合は数値として扱って1000倍
            const value = parseFloat(this.display);
            this.display = String(value * 1000);
        } else {
            // 整数の場合は単純に000を追加
            this.display = this.display + '000';
        }

        this.waitingForOperand = false;
        return this.display;
    }
}

// 電卓状態クラス
class CalculatorState {
    constructor() {
        this.display = '0';
        this.operand = null;
        this.operator = null;
        this.waitingForOperand = false;
        this.hasError = false;
        this.clearMode = 'C';
    }
}

// 数値フォーマッター
class NumberFormatter {
    static formatWithSeparators(number, decimals = 2, roundResult = false) {
        if (isNaN(number)) return '';

        let processedNumber = number;

        // 計算結果の場合は四捨五入
        if (roundResult) {
            processedNumber = Math.round(number * Math.pow(10, decimals)) / Math.pow(10, decimals);
        }

        const options = {
            minimumFractionDigits: 0,
            maximumFractionDigits: decimals,
            useGrouping: true
        };

        return new Intl.NumberFormat('en-US', options).format(processedNumber);
    }

    static parseFromFormatted(formattedString) {
        if (!formattedString) return NaN;
        return parseFloat(formattedString.replace(/,/g, ''));
    }

    static formatInput(value) {
        // 数字と小数点のみを許可
        const cleaned = value.replace(/[^\d.]/g, '');

        // 複数の小数点を防ぐ
        const parts = cleaned.split('.');
        if (parts.length > 2) {
            return parts[0] + '.' + parts.slice(1).join('');
        }

        return cleaned;
    }

    static formatInputDisplay(value) {
        // 入力値を小数点以下まで表示（四捨五入しない）
        if (!value || value === '') return '';

        const num = parseFloat(value);
        if (isNaN(num)) return value;

        // 小数点以下がある場合はそのまま表示
        if (value.includes('.')) {
            return value;
        }

        return num.toString();
    }
}

// 状態管理クラス
class StateManager {
    constructor(storageKey) {
        this.storageKey = storageKey;
    }

    save(state) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(state));
        } catch (error) {
            console.warn('状態の保存に失敗しました:', error);
        }
    }

    load() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            return saved ? JSON.parse(saved) : null;
        } catch (error) {
            console.warn('状態の読み込みに失敗しました:', error);
            return null;
        }
    }

    clear() {
        try {
            localStorage.removeItem(this.storageKey);
        } catch (error) {
            console.warn('状態のクリアに失敗しました:', error);
        }
    }

    isAvailable() {
        try {
            const test = '__test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch {
            return false;
        }
    }
}

// 入力ハンドラークラス
class InputHandler {
    constructor(app) {
        this.app = app;
        this.setupEventListeners();
    }

    setupEventListeners() {
        // キーボードイベント
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));

        // 電卓ボタンイベント
        document.querySelectorAll('.number-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const number = e.target.dataset.number;
                this.app.handleInput(number);
            });
        });

        document.querySelectorAll('.operator-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const operation = e.target.dataset.op;
                this.app.handleOperation(operation);
            });
        });

        document.getElementById('equalsBtn').addEventListener('click', () => {
            this.app.handleOperation('=');
        });

        document.getElementById('clearBtn').addEventListener('click', () => {
            this.app.handleClear();
        });

        document.getElementById('backspaceBtn').addEventListener('click', () => {
            this.app.handleOperation('⌫');
        });

        document.getElementById('kBtn').addEventListener('click', () => {
            this.app.handleKButton();
        });
    }

    handleKeyPress(event) {
        const key = event.key;

        // レート入力フィールドや検索フィールドでの入力は処理しない
        if (event.target.id === 'rateInput' || event.target.id === 'currencySearch') {
            return;
        }

        // 数字キー
        if (/[0-9]/.test(key)) {
            event.preventDefault();
            this.app.handleInput(key);
        }
        // 小数点
        else if (key === '.') {
            event.preventDefault();
            this.app.handleInput('.');
        }
        // 演算子
        else if (key === '+') {
            event.preventDefault();
            this.app.handleOperation('+');
        }
        else if (key === '-') {
            event.preventDefault();
            this.app.handleOperation('-');
        }
        else if (key === '*') {
            event.preventDefault();
            this.app.handleOperation('×');
        }
        else if (key === '/') {
            event.preventDefault();
            this.app.handleOperation('÷');
        }
        // Enterキー (=)
        else if (key === 'Enter') {
            event.preventDefault();
            this.app.handleOperation('=');
        }
        // Backspaceキー
        else if (key === 'Backspace') {
            event.preventDefault();
            this.app.handleOperation('⌫');
        }
        // Deleteキー (C)
        else if (key === 'Delete') {
            event.preventDefault();
            this.app.handleClear();
        }
        // Escapeキー (AC)
        else if (key === 'Escape') {
            event.preventDefault();
            this.app.state.clearMode = 'AC';
            this.app.handleClear();
        }
        // Kキー (000追加)
        else if (key.toLowerCase() === 'k') {
            event.preventDefault();
            this.app.handleKButton();
        }
        // Tabキー (フォーカス移動)
        else if (key === 'Tab') {
            const currentPanel = this.app.state.activePanel;
            const newPanel = currentPanel === 'top' ? 'bottom' : 'top';
            this.app.state.activePanel = newPanel;
            this.app.updatePanelFocus();

            const targetInput = newPanel === 'top' ?
                document.getElementById('topAmountInput') :
                document.getElementById('bottomAmountInput');
            targetInput.focus();
        }
    }
}

// 通知管理クラス
class NotificationManager {
    constructor() {
        this.notification = document.getElementById('notification');
        this.message = document.getElementById('notificationMessage');
        this.timeout = null;
    }

    show(message, type = 'info') {
        this.message.textContent = message;
        this.notification.className = `notification ${type}`;
        this.notification.style.display = 'block';

        if (this.timeout) {
            clearTimeout(this.timeout);
        }

        this.timeout = setTimeout(() => {
            this.hide();
        }, 5000);
    }

    hide() {
        this.notification.style.display = 'none';
        if (this.timeout) {
            clearTimeout(this.timeout);
            this.timeout = null;
        }
    }
}

// アプリケーション初期化
document.addEventListener('DOMContentLoaded', () => {
    const app = new CurrencyCalculatorApp();
    app.init();

    // グローバルに公開（デバッグ用）
    window.currencyApp = app;
});