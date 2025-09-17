# Requirements Document

## Introduction

通貨換算電卓アプリは、2つの通貨間での金額換算と電卓機能を組み合わせたWebアプリケーションです。PHPとJavaScriptを使用して、リアルタイムでの通貨換算と標準的な電卓操作を提供します。整数レートでの換算、桁区切り表示、キーボード・画面ボタン両対応の入力システムを特徴とします。

## Requirements

### Requirement 1

**User Story:** As a user, I want to convert amounts between two currencies using integer exchange rates, so that I can quickly calculate currency conversions with simplified rates.

#### Acceptance Criteria

1. WHEN the application loads THEN the system SHALL display two currency input panels (top and bottom) with default currency selections
2. WHEN a user enters an amount in either panel THEN the system SHALL immediately calculate and display the converted amount in the other panel using the current integer rate
3. WHEN the exchange rate is set THEN the system SHALL enforce integer values only, rounding any decimal input to the nearest integer
4. IF the rate becomes 0 or negative THEN the system SHALL automatically correct it to 1 and notify the user
5. WHEN currencies are swapped THEN the system SHALL recalculate the rate as max(1, round(1/R)) to maintain integer constraint

### Requirement 2

**User Story:** As a user, I want to select from multiple currencies including Asian currencies, so that I can work with the currencies I need most frequently.

#### Acceptance Criteria

1. WHEN a user clicks on a currency symbol/code THEN the system SHALL display a currency selection modal with search functionality
2. WHEN the currency modal opens THEN the system SHALL show sections for major currencies, Asian currencies, and recently used currencies
3. WHEN displaying currencies THEN the system SHALL show currency code, symbol, and name together (e.g., "USD $", "THB ฿", "IDR Rp")
4. WHEN the same currency is selected for both panels THEN the system SHALL automatically set the exchange rate to 1
5. WHEN a currency is selected THEN the system SHALL apply the appropriate decimal places for that currency (JPY/KRW/VND/KHR/IDR=0, USD/EUR/THB/MYR/PHP=2)

### Requirement 3

**User Story:** As a user, I want to perform calculator operations on currency amounts, so that I can do calculations and see the results converted to both currencies.

#### Acceptance Criteria

1. WHEN a user performs calculator operations THEN the system SHALL apply calculations to the currently active (focused) currency panel
2. WHEN the equals button is pressed THEN the system SHALL display the result in the active panel and immediately convert it to the other currency
3. WHEN calculator buttons are pressed THEN the system SHALL support sequential calculation operations (+, -, ×, ÷)
4. WHEN division by zero occurs THEN the system SHALL display "Error" and require AC (All Clear) to reset
5. WHEN calculation overflow occurs THEN the system SHALL display "Error" and require AC to reset

### Requirement 4

**User Story:** As a user, I want to input numbers using both on-screen buttons and keyboard, so that I can use the method most convenient for me.

#### Acceptance Criteria

1. WHEN a user clicks on-screen number buttons THEN the system SHALL input the corresponding digit into the active panel
2. WHEN a user types on the keyboard THEN the system SHALL accept number keys (0-9), decimal point (.), and operation keys (+, -, *, /)
3. WHEN Enter key is pressed THEN the system SHALL perform the equals operation
4. WHEN Backspace is pressed THEN the system SHALL delete the last entered character
5. WHEN Tab/Shift+Tab is pressed THEN the system SHALL move focus between the top and bottom currency panels
6. WHEN Delete key is pressed THEN the system SHALL perform entry clear (C operation)
7. WHEN Escape key is pressed THEN the system SHALL perform all clear (AC operation)

### Requirement 5

**User Story:** As a user, I want a unified clear button that switches between entry clear and all clear, so that I can efficiently clear data with a single button.

#### Acceptance Criteria

1. WHEN the application starts THEN the clear button SHALL display "C"
2. WHEN the C button is pressed once THEN the system SHALL clear only the active panel's value, recalculate the other panel, and change the button display to "AC"
3. WHEN the AC button is pressed THEN the system SHALL clear both panels' amounts, calculation state, and error displays, then change the button display back to "C"
4. WHEN any other operation is performed after AC state THEN the system SHALL automatically change the button display back to "C"
5. WHEN 2 seconds pass in AC state without interaction THEN the system SHALL automatically change the button display back to "C"
6. WHEN an error is displayed THEN pressing the clear button once SHALL perform AC operation regardless of current state

### Requirement 6

**User Story:** As a user, I want to see numbers with thousand separators and proper decimal formatting, so that I can easily read large amounts and currency values.

#### Acceptance Criteria

1. WHEN numbers are displayed in currency panels THEN the system SHALL show thousand separators using commas (e.g., 12,345.67)
2. WHEN numbers are displayed in the rate field THEN the system SHALL show thousand separators for integer rates (e.g., 1,234)
3. WHEN editing numbers with thousand separators THEN the system SHALL maintain cursor position correctly during reformatting
4. WHEN displaying currency amounts THEN the system SHALL round to the appropriate decimal places for each currency
5. WHEN a user types a decimal point THEN the system SHALL accept only one decimal point per number
6. WHEN invalid characters are entered THEN the system SHALL reject them and maintain the current valid number

### Requirement 7

**User Story:** As a user, I want to manually adjust exchange rates or fetch current rates, so that I can use accurate or preferred exchange rates for my calculations.

#### Acceptance Criteria

1. WHEN the application loads THEN the system SHALL display default exchange rates from built-in data, converted to integers
2. WHEN a user clicks in the rate input field THEN the system SHALL allow manual entry of integer exchange rates
3. WHEN a non-integer rate is entered THEN the system SHALL round it to the nearest integer and update the display
4. WHEN a "Get Latest Rate" button is clicked THEN the system SHALL attempt to fetch current exchange rates from an external API
5. WHEN external rate fetching fails THEN the system SHALL maintain the previous rate and show a notification
6. WHEN rates are updated THEN the system SHALL immediately recalculate and update both currency panels

### Requirement 8

**User Story:** As a user, I want my currency selections and settings to be remembered, so that I can continue where I left off in future sessions.

#### Acceptance Criteria

1. WHEN the application closes THEN the system SHALL save the current currency pair, exchange rate, and active panel to local storage
2. WHEN the application loads THEN the system SHALL restore the last used currency pair and exchange rate from local storage
3. WHEN currencies are selected THEN the system SHALL update the recently used currencies list
4. WHEN the recently used currencies list exceeds a limit THEN the system SHALL remove the oldest entries
5. WHEN local storage is not available THEN the system SHALL function normally with default settings without errors

### Requirement 9

**User Story:** As a user, I want the application to have a calculator-like design that works well on both desktop and mobile devices, so that I can use it comfortably on any device.

#### Acceptance Criteria

1. WHEN the application loads THEN the system SHALL display a calculator-style grid layout for operation buttons
2. WHEN viewed on mobile devices THEN the system SHALL provide touch-optimized button sizes and spacing
3. WHEN buttons are pressed THEN the system SHALL provide visual feedback (highlighting/animation)
4. WHEN the application is used on different screen sizes THEN the system SHALL maintain usability and readability
5. WHEN focus moves between elements THEN the system SHALL provide clear visual indicators of the active element

### Requirement 10

**User Story:** As a user, I want the application to handle errors gracefully and provide clear feedback, so that I understand what went wrong and how to fix it.

#### Acceptance Criteria

1. WHEN calculation errors occur THEN the system SHALL display "Error" in the affected panel
2. WHEN invalid rate values are entered THEN the system SHALL show a notification and correct the value
3. WHEN network requests fail THEN the system SHALL show appropriate error messages
4. WHEN the maximum number of digits is exceeded THEN the system SHALL prevent further input and show a warning
5. WHEN errors are displayed THEN the system SHALL provide clear instructions on how to clear the error state