// Test formatCurrency function
const formatCurrency = (amount, showPrefix = true) => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return showPrefix ? 'RM 0.00' : '0.00'
  }
  const formatted = amount.toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return showPrefix ? `RM ${formatted}` : formatted
}

console.log('=== Currency Formatting Tests ===')
console.log('Test 1 (120000):', formatCurrency(120000))
console.log('Test 2 (58000):', formatCurrency(58000))
console.log('Test 3 (120000, no prefix):', formatCurrency(120000, false))
console.log('Test 4 (15000.50):', formatCurrency(15000.50))
console.log('Test 5 (1000000):', formatCurrency(1000000))
console.log('Test 6 (null):', formatCurrency(null))
console.log('Test 7 (undefined):', formatCurrency(undefined))
