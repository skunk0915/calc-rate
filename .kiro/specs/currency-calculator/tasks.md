# Implementation Plan

- [ ] 1. Set up project structure and core data files
  - Create directory structure (public/, data/, assets/)
  - Create currencies.json with currency definitions including Asian currencies
  - Create default_rates.json with initial exchange rates
  - _Requirements: 2.2, 2.3, 2.4, 7.1_

- [ ] 2. Create basic PHP entry point and HTML structure
  - Implement index.php with HTML template for calculator layout
  - Create basic CSS grid layout for calculator buttons and currency panels
  - Embed currency data and default rates into HTML for JavaScript access
  - _Requirements: 1.1, 9.1, 9.4_

- [ ] 3. Implement NumberFormatter utility class
  - Create NumberFormatter class with thousand separator formatting
  - Implement parseFromFormatted method to convert formatted strings back to numbers
  - Add maintainCursorPosition method for input field cursor handling
  - Write unit tests for all formatting functions
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ] 4. Implement Calculator core logic
  - Create Calculator class with sequential calculation operations
  - Implement input, operation, equals, clear, and allClear methods
  - Add error handling for division by zero and overflow conditions
  - Write unit tests for all calculator operations and error cases
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ] 5. Implement CurrencyConverter class
  - Create CurrencyConverter with integer rate conversion logic
  - Implement convertTopToBottom and convertBottomToTop methods
  - Add validateAndNormalizeRate method with integer enforcement
  - Write unit tests for conversion calculations and rate validation
  - _Requirements: 1.2, 1.3, 1.4, 1.5_

- [ ] 6. Create StateManager for data persistence
  - Implement StateManager class with LocalStorage save/load functionality
  - Add error handling for storage unavailability and corrupted data
  - Implement state versioning and migration logic
  - Write unit tests for storage operations and error conditions
  - _Requirements: 8.1, 8.2, 8.4, 8.5_

- [ ] 7. Implement CurrencySelector modal component
  - Create currency selection modal with search functionality
  - Implement filtering by major currencies, Asian currencies, and recent usage
  - Add currency display with code, symbol, and name formatting
  - Write tests for currency filtering and selection logic
  - _Requirements: 2.1, 2.2, 2.3, 8.3_

- [ ] 8. Create main CurrencyCalculatorApp class
  - Implement main application class that coordinates all components
  - Add initialization logic with state restoration from StateManager
  - Implement currency switching and rate update methods
  - Create methods for handling input and triggering conversions
  - _Requirements: 1.1, 1.2, 8.2_

- [ ] 9. Implement unified clear button logic (C/AC toggle)
  - Add clear mode state management to Calculator class
  - Implement C (entry clear) and AC (all clear) toggle behavior
  - Add 2-second timeout to automatically reset AC back to C
  - Create logic to reset to C mode on any other operation
  - Write tests for all clear button state transitions
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

- [ ] 10. Create InputHandler for keyboard and button input
  - Implement InputHandler class for keyboard event processing
  - Add support for number keys, operation keys, Enter, Backspace, Delete, Escape
  - Implement Tab/Shift+Tab focus management between currency panels
  - Add on-screen button click handling with visual feedback
  - Write tests for all keyboard shortcuts and button interactions
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

- [ ] 11. Integrate real-time currency conversion
  - Connect CurrencyConverter to input handlers for immediate conversion
  - Implement bidirectional conversion (top-to-bottom and bottom-to-top)
  - Add active panel tracking to determine conversion direction
  - Ensure conversions trigger after calculator operations complete
  - Write integration tests for conversion workflows
  - _Requirements: 1.2, 3.1, 3.2_

- [ ] 12. Implement currency panel UI and interactions
  - Create currency panel components with amount input fields
  - Add currency selector buttons with proper formatting (code + symbol)
  - Implement focus management and active panel indication
  - Add proper decimal place handling per currency type
  - Write tests for currency panel interactions and formatting
  - _Requirements: 2.3, 2.4, 2.5, 6.5_

- [ ] 13. Add rate input field with validation
  - Create rate input field with integer-only validation
  - Implement automatic correction of invalid rates (0/negative to 1)
  - Add user notifications for rate corrections
  - Implement rate recalculation when currencies are swapped
  - Write tests for rate validation and correction logic
  - _Requirements: 1.3, 1.4, 1.5, 7.2, 7.3_

- [ ] 14. Implement error handling and user feedback
  - Add error display system for calculation and validation errors
  - Implement notification system for rate corrections and warnings
  - Add error recovery mechanisms (AC to clear errors)
  - Create user-friendly error messages and instructions
  - Write tests for all error conditions and recovery paths
  - _Requirements: 10.1, 10.2, 10.4, 10.5, 5.6_

- [ ] 15. Add responsive design and mobile optimization
  - Implement responsive CSS for mobile and desktop layouts
  - Add touch-optimized button sizes and spacing for mobile
  - Implement visual feedback for button presses and focus states
  - Ensure proper scaling and usability across different screen sizes
  - Test on various devices and browsers
  - _Requirements: 9.2, 9.3, 9.4, 9.5_

- [ ] 16. Integrate all components and finalize application
  - Wire all components together in the main application
  - Implement application initialization and startup sequence
  - Add final integration between calculator, converter, and UI components
  - Ensure state persistence works across all user interactions
  - Perform comprehensive testing of complete user workflows
  - _Requirements: 1.1, 8.1, 8.2_

- [ ] 17. Add optional live exchange rate fetching
  - Create optional rates.php endpoint for external API integration
  - Implement AJAX calls to fetch current exchange rates
  - Add error handling for network failures and API errors
  - Implement rate caching and fallback to previous rates
  - Write tests for API integration and error scenarios
  - _Requirements: 7.4, 7.5, 10.3_

- [ ] 18. Implement comprehensive testing suite
  - Create unit tests for all JavaScript classes and methods
  - Add integration tests for component interactions
  - Implement end-to-end tests for complete user workflows
  - Add performance tests for calculation speed and memory usage
  - Create accessibility tests for keyboard navigation and screen readers
  - _Requirements: All requirements validation_