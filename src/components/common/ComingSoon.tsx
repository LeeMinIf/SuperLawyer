'use client';

import { Clock, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ComingSoonProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  features?: string[];
}

export function ComingSoon({
  title,
  description = 'This feature is currently under active development.',
  icon,
  features,
}: ComingSoonProps) {
  return (
    <Card className="bg-white dark:bg-gray-900 border border-border">
      <CardContent className="flex min-h-[500px] items-center justify-center p-12">
        <div className="max-w-2xl text-center space-y-8">
          {/* Icon */}
          <div className="flex justify-center">
            {icon || (
              <div className="relative">
                <Clock className="h-20 w-20 text-primary/70" />
                <Sparkles className="absolute -top-2 -right-2 h-8 w-8 text-yellow-500 animate-pulse" />
              </div>
            )}
          </div>

          {/* Badge */}
          <Badge
            variant="secondary"
            className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 border border-orange-300 dark:border-orange-700 px-6 py-2 text-base font-semibold"
          >
            🚧 Under Development
          </Badge>

          {/* Title */}
          <div className="space-y-3">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {title}
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
              {description}
            </p>
          </div>

          {/* Features List */}
          {features && features.length > 0 && (
            <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
              <p className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Upcoming Features:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left max-w-xl mx-auto">
                {features.map((feature, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 border border-gray-200 dark:border-gray-700"
                  >
                    <span className="text-blue-600 dark:text-blue-400 mt-0.5 font-bold">✓</span>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              This feature will be available as soon as possible.
              <br />
              Thank you for your patience.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
