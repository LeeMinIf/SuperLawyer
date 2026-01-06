"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AnimatedCurrency, AnimatedNumber } from "@/components/ui/animated-number"
import { formatCurrency } from "@/lib/utils"
import { DollarSign } from "lucide-react"

export default function TestCurrencyPage() {
  // Test values as requested
  const testValues = [
    105000.00,
    91500.00,
    1234567.89,
    50000.50,
    9999999.99,
  ]

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Currency Formatting Test</h1>
        <p className="text-muted-foreground mt-2">
          Verify thousand separators (commas) in currency values
        </p>
      </div>

      {/* Animated Currency Cards */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Animated Currency (with count-up animation)</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {testValues.map((value, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Test Value #{index + 1}</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  RM <AnimatedCurrency value={value} duration={2000} showRM={false} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Raw value: {value}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Static Formatted Currency */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Static Currency (no animation)</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {testValues.map((value, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Static Test #{index + 1}</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  {formatCurrency(value, true)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Without prefix: {formatCurrency(value, false)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Expected vs Actual */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Verification Table</h2>
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 font-semibold">Raw Value</th>
                    <th className="text-left p-3 font-semibold">Expected Format</th>
                    <th className="text-left p-3 font-semibold">Actual Format</th>
                    <th className="text-center p-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b bg-blue-50 dark:bg-blue-950/20">
                    <td className="p-3 font-semibold">105000.00</td>
                    <td className="p-3 font-mono text-blue-600">105,000.00</td>
                    <td className="p-3 font-mono font-semibold">{formatCurrency(105000.00, false)}</td>
                    <td className="p-3 text-center">
                      {formatCurrency(105000.00, false) === "105,000.00" ?
                        <span className="text-green-600 font-semibold">✓ Pass</span> :
                        <span className="text-red-600 font-semibold">✗ Fail ({formatCurrency(105000.00, false)})</span>
                      }
                    </td>
                  </tr>
                  <tr className="border-b bg-blue-50 dark:bg-blue-950/20">
                    <td className="p-3 font-semibold">91500.00</td>
                    <td className="p-3 font-mono text-blue-600">91,500.00</td>
                    <td className="p-3 font-mono font-semibold">{formatCurrency(91500.00, false)}</td>
                    <td className="p-3 text-center">
                      {formatCurrency(91500.00, false) === "91,500.00" ?
                        <span className="text-green-600 font-semibold">✓ Pass</span> :
                        <span className="text-red-600 font-semibold">✗ Fail ({formatCurrency(91500.00, false)})</span>
                      }
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">1234567.89</td>
                    <td className="p-3 font-mono">1,234,567.89</td>
                    <td className="p-3 font-mono">{formatCurrency(1234567.89, false)}</td>
                    <td className="p-3 text-center">
                      {formatCurrency(1234567.89, false) === "1,234,567.89" ?
                        <span className="text-green-600 font-semibold">✓ Pass</span> :
                        <span className="text-red-600 font-semibold">✗ Fail</span>
                      }
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">50000.50</td>
                    <td className="p-3 font-mono">50,000.50</td>
                    <td className="p-3 font-mono">{formatCurrency(50000.50, false)}</td>
                    <td className="p-3 text-center">
                      {formatCurrency(50000.50, false) === "50,000.50" ?
                        <span className="text-green-600 font-semibold">✓ Pass</span> :
                        <span className="text-red-600 font-semibold">✗ Fail</span>
                      }
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">9999999.99</td>
                    <td className="p-3 font-mono">9,999,999.99</td>
                    <td className="p-3 font-mono">{formatCurrency(9999999.99, false)}</td>
                    <td className="p-3 text-center">
                      {formatCurrency(9999999.99, false) === "9,999,999.99" ?
                        <span className="text-green-600 font-semibold">✓ Pass</span> :
                        <span className="text-red-600 font-semibold">✗ Fail</span>
                      }
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
