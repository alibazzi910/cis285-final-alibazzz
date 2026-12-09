import { Money } from '@/components/money'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, getCurrencyFromGroup } from '@/lib/utils'
import type { AppRouterOutput } from '@/trpc/routers/_app'
import { useLocale, useTranslations } from 'next-intl'
import Link from 'next/link'
import { StatBar } from './stat-bar'

type Summary = AppRouterOutput['groups']['stats']['overview']['monthlyBudget']

export function MonthlyBudgetCard({
  groupId,
  summary,
  isError,
}: {
  groupId: string
  summary?: Summary
  isError: boolean
}) {
  const t = useTranslations('Stats.MonthlyBudget')
  const locale = useLocale()
  const month =
    summary &&
    new Intl.DateTimeFormat(locale, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(`${summary.month}-01T00:00:00Z`))
  const currency = summary && getCurrencyFromGroup(summary)

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        {month && <CardDescription>{t('month', { month })}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-4">
        {isError || summary === null ? (
          <p role="alert" className="text-sm text-destructive">
            {t('error')}
          </p>
        ) : !summary || !currency ? (
          <Skeleton className="h-8 w-full" />
        ) : (
          <>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-sm text-muted-foreground">{t('spent')}</dt>
                <dd>
                  <Money currency={currency} amount={summary.spent} bold />
                </dd>
              </div>
              {summary.budget !== null && summary.remaining !== null && (
                <>
                  <div>
                    <dt className="text-sm text-muted-foreground">
                      {t('budget')}
                    </dt>
                    <dd>
                      <Money currency={currency} amount={summary.budget} bold />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">
                      {t('remaining')}
                    </dt>
                    <dd>
                      <Money
                        currency={currency}
                        amount={summary.remaining}
                        bold
                      />
                    </dd>
                  </div>
                </>
              )}
            </dl>
            {summary.fractionUsed === null || summary.remaining === null ? (
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm text-muted-foreground">{t('unset')}</p>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/groups/${groupId}/edit`}>{t('edit')}</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <StatBar
                  value={Math.min(1, Math.max(0, summary.fractionUsed))}
                  max={1}
                  color={
                    summary.remaining < 0
                      ? 'hsl(var(--destructive))'
                      : 'hsl(var(--primary))'
                  }
                />
                <p className="text-sm text-muted-foreground">
                  {t('used', {
                    percent: new Intl.NumberFormat(locale, {
                      style: 'percent',
                      maximumFractionDigits: 1,
                    }).format(summary.fractionUsed),
                  })}
                </p>
                {summary.remaining < 0 && (
                  <p
                    className="text-sm font-medium text-destructive"
                    role="status"
                  >
                    {t('over', {
                      amount: formatCurrency(
                        currency,
                        -summary.remaining,
                        locale,
                      ),
                    })}
                  </p>
                )}
                {summary.remaining === 0 && (
                  <p className="text-sm font-medium">{t('reached')}</p>
                )}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
