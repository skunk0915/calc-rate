# Design Document

## Overview

通貨換算電卓アプリは、PHPとJavaScriptを使用したWebアプリケーションです。PHPは初期画面の生成と静的データの配信を担当し、JavaScriptがリアルタイムの通貨換算、電卓機能、UI制御を処理します。整数レートでの換算、桁区切り表示、キーボード・タッチ両対応を特徴とする電卓風デザインのアプリケーションです。

## Architecture

### System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Browser       │    │   PHP Server    │    │   Data Files    │
│                 │    │                 │    │                 │
│ ┌─────────────┐ │    │ ┌─────────────┐ │    │ ┌─────────────┐ │
│ │ JavaScript  │ │    │ │ index.php   │ │    │ │currencies.  │ │
│ │ App Logic   │ │◄───┤ │             │ │◄───┤ │json         │ │
│ └─────────────┘ │    │ └─────────────┘ │    │ └─────────────┘ │
│ ┌─────────────┐ │    │ ┌─────────────┐ │    │ ┌─────────────┐ │
│ │ HTML/CSS    │ │    │ │ rates.php   │ │    │ │default_     │ │
│ │ UI          │ │    │ │ (optional)  │ │    │ │rates.json   │ │
│ └─────────────┘ │    │ └─────────────┘ │    │ └─────────────┘ │
│ ┌─────────────┐ │    └─────────────────┘    └─────────────────┘
│ │LocalStorage │ │
│ │State        │ │
│ └─────────────┘ │
└─────────────────┘
```

### Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: PHP 7.4+
- **Data Storage**: JSON files, LocalStorage
- **Optional**: External API for live exchange rates
- **Math Library**: JavaScript decimal.js for precision calculations

### Request Flow

1. **Initial Load**: PHP generates HTML with embedded currency data and default rates
2. **User Interaction**: JavaScript handles all UI interactions and calculations
3. **State Persistence**: LocalStorage saves user preferences and last state
4. **Rate Updates**: Optional AJAX calls to PHP endpoint for live rates

## Components and Interfaces

### Core Components

#### 1. CurrencyCalculatorApp (Main Application)
```javascript
class CurrencyCalculatorApp {
    constructor(currencies, defaultRates)
    init()
    handleInput(value, source)
    handleOperation(operation)
    handleClear()
    switchCurrency(panel, currencyCode)
    updateRate(newRate)
}
```

**Responsibilities:**
- Initialize application state
- Coordinate between all components
- Handle high-level user interactions
- Manage application lifecycle

#### 2. CurrencyConverter
```javascript
class CurrencyConverter {
    constructor(rate)
    convertTopToBottom(amount)
    convertBottomToTop(amount)
    setRate(rate)
    validateAndNormalizeRate(rate)
}
```

**Responsibilities:**
- Perform currency conversions using integer rates
- Validate and normalize exchange rates
- Handle rate calculations for currency swaps

#### 3. Calculator
```javascript
class Calculator {
    constructor()
    input(digit)
    operation(op)
    equals()
    clear()
    allClear()
    backspace()
    getDisplayValue()
    hasError()
}
```

**Responsibilities:**
- Handle sequential calculator operations
- Manage calculation state and history
- Process mathematical operations
- Handle error states (division by zero, overflow)

#### 4. CurrencySelector
```javascript
class CurrencySelector {
    constructor(currencies, onSelect)
    show(currentCurrency)
    hide()
    filter(searchTerm)
    selectCurrency(currencyCode)
}
```

**Responsibilities:**
- Display currency selection modal
- Handle currency search and filtering
- Manage recently used currencies
- Provide currency selection interface

#### 5. NumberFormatter
```javascript
class NumberFormatter {
    static formatWithSeparators(number, decimals)
    static parseFromFormatted(formattedString)
    static maintainCursorPosition(input, oldValue, newValue, cursorPos)
}
```

**Responsibilities:**
- Format numbers with thousand separators
- Parse formatted numbers back to numeric values
- Maintain cursor position during formatting
- Handle decimal place restrictions per currency

#### 6. StateManager
```javascript
class StateManager {
    constructor(storageKey)
    save(state)
    load()
    clear()
    isAvailable()
}
```

**Responsibilities:**
- Persist application state to LocalStorage
- Restore state on application load
- Handle storage availability and errors
- Manage state versioning

#### 7. InputHandler
```javascript
class InputHandler {
    constructor(app)
    setupKeyboardListeners()
    setupButtonListeners()
    handleKeyPress(event)
    handleButtonClick(button, value)
}
```

**Responsibilities:**
- Handle keyboard input events
- Manage on-screen button interactions
- Coordinate input between keyboard and buttons
- Handle focus management

### Component Interactions

```mermaid
graph TD
    A[CurrencyCalculatorApp] --> B[CurrencyConverter]
    A --> C[Calculator]
    A --> D[CurrencySelector]
    A --> E[NumberFormatter]
    A --> F[StateManager]
    A --> G[InputHandler]
    
    G --> A
    D --> A
    C --> E
    B --> E
    A --> H[DOM Elements]
    F --> I[LocalStorage]
```

## Data Models

### Currency Model
```javascript
const Currency = {
    code: String,        // "USD", "JPY", "THB"
    symbol: String,      // "$", "¥", "฿"
    name: String,        // "US Dollar", "Japanese Yen"
    decimals: Number     // 2, 0, 2
}
```

### Application State Model
```javascript
const AppState = {
    topCurrency: String,     // Currency code for top panel
    bottomCurrency: String,  // Currency code for bottom panel
    rate: Number,           // Integer exchange rate (1 top = rate bottom)
    topAmount: String,      // Formatted amount string
    bottomAmount: String,   // Formatted amount string
    activePanel: String,    // "top" or "bottom"
    calculatorState: Object, // Calculator's internal state
    recentCurrencies: Array, // Recently used currency codes
    lastUpdated: Date       // Timestamp of last state update
}
```

### Calculator State Model
```javascript
const CalculatorState = {
    display: String,        // Current display value
    operand: Number,        // First operand
    operator: String,       // Current operator (+, -, *, /)
    waitingForOperand: Boolean, // Waiting for next number input
    hasError: Boolean,      // Error state flag
    clearMode: String       // "C" or "AC"
}
```

### Currency Data Structure
```json
{
    "currencies": [
        {
            "code": "USD",
            "symbol": "$",
            "name": "US Dollar",
            "decimals": 2
        },
        {
            "code": "JPY",
            "symbol": "¥",
            "name": "Japanese Yen",
            "decimals": 0
        }
    ]
}
```

### Default Rates Structure
```json
{
    "rates": {
        "USD_JPY": 150,
        "USD_EUR": 1,
        "USD_THB": 36,
        "USD_VND": 24000
    },
    "lastUpdated": "2024-01-01T00:00:00Z"
}
```

## Error Handling

### Error Types and Handling

#### 1. Calculation Errors
- **Division by Zero**: Display "Error", require AC to clear
- **Overflow**: Display "Error", require AC to clear
- **Invalid Operations**: Ignore invalid input, maintain current state

#### 2. Rate Validation Errors
- **Non-numeric Input**: Show notification, revert to previous rate
- **Zero or Negative**: Auto-correct to 1, show notification
- **Decimal Input**: Round to nearest integer, update display

#### 3. Network Errors (Optional Rate Fetching)
- **API Failure**: Show notification, maintain current rate
- **Timeout**: Show notification, maintain current rate
- **Invalid Response**: Show notification, maintain current rate

#### 4. Storage Errors
- **LocalStorage Unavailable**: Function normally with defaults
- **Storage Full**: Clear old data, save current state
- **Corrupted Data**: Reset to defaults, show notification

### Error Recovery Strategies

```javascript
const ErrorHandler = {
    handleCalculationError(error) {
        // Set error state, require AC to clear
        this.calculator.setError(true);
        this.updateDisplay("Error");
        this.setClearMode("AC");
    },
    
    handleRateError(invalidRate) {
        // Correct invalid rate, notify user
        const correctedRate = Math.max(1, Math.round(Math.abs(invalidRate)));
        this.showNotification(`Rate corrected to ${correctedRate}`);
        return correctedRate;
    },
    
    handleStorageError(error) {
        // Fallback to defaults, log error
        console.warn("Storage error:", error);
        return this.getDefaultState();
    }
}
```

## Testing Strategy

### Unit Testing

#### JavaScript Components
- **CurrencyConverter**: Test conversion calculations, rate validation
- **Calculator**: Test all mathematical operations, error conditions
- **NumberFormatter**: Test formatting, parsing, cursor maintenance
- **StateManager**: Test save/load operations, error handling

#### Test Framework
- **Jest** for JavaScript unit tests
- **PHPUnit** for PHP backend tests (if applicable)

### Integration Testing

#### Component Integration
- Test interaction between Calculator and CurrencyConverter
- Test StateManager with all components
- Test InputHandler with UI components

#### Browser Testing
- Test keyboard input handling
- Test touch/click interactions
- Test responsive design on different screen sizes

### End-to-End Testing

#### User Workflows
- Complete currency conversion workflow
- Calculator operations with conversion
- Currency selection and rate updates
- State persistence across sessions

#### Cross-browser Testing
- Chrome, Firefox, Safari, Edge
- Mobile browsers (iOS Safari, Chrome Mobile)
- Keyboard and touch input validation

### Performance Testing

#### Metrics
- Initial load time < 1 second
- Input to conversion response < 100ms
- Memory usage monitoring
- Battery usage on mobile devices

#### Load Testing
- Multiple rapid calculations
- Large number formatting
- Extensive currency switching

### Accessibility Testing

#### WCAG Compliance
- Keyboard navigation support
- Screen reader compatibility
- Color contrast validation
- Focus management testing

#### Testing Tools
- axe-core for automated accessibility testing
- Manual testing with screen readers
- Keyboard-only navigation testing

## Security Considerations

### Input Validation
- Sanitize all user inputs
- Validate numeric inputs on both client and server
- Prevent XSS through proper output encoding

### Data Protection
- No sensitive data storage
- LocalStorage data is non-sensitive
- Optional API calls use HTTPS only

### Rate Limiting
- Limit external API calls to prevent abuse
- Implement client-side rate limiting for API requests

## Performance Optimization

### JavaScript Optimization
- Use efficient decimal arithmetic library
- Minimize DOM manipulations
- Implement debouncing for rapid input
- Lazy load currency selection modal

### Caching Strategy
- Cache currency data in memory
- Cache formatted numbers to avoid recalculation
- Use LocalStorage for persistent caching

### Bundle Optimization
- Minify JavaScript and CSS
- Use modern JavaScript features with appropriate polyfills
- Optimize images and icons

## Deployment Architecture

### File Structure
```
public/
├── index.php              # Main application entry point
├── assets/
│   ├── js/
│   │   ├── app.js        # Main application JavaScript
│   │   ├── decimal.min.js # Decimal arithmetic library
│   │   └── components/   # Individual component files
│   ├── css/
│   │   ├── styles.css    # Main stylesheet
│   │   └── responsive.css # Mobile responsive styles
│   └── images/           # Icons and images
├── data/
│   ├── currencies.json   # Currency definitions
│   └── default_rates.json # Default exchange rates
└── api/
    └── rates.php         # Optional live rates endpoint
```

### Environment Requirements
- **PHP**: 7.4 or higher
- **Web Server**: Apache/Nginx with PHP support
- **Browser Support**: Modern browsers with ES6 support
- **Optional**: cURL extension for external API calls