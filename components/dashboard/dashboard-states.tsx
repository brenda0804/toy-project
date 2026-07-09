"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

/** 로딩 중: 차트·상세 자리에 스켈레톤 */
export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-4" data-testid="dashboard-skeleton">
      <Card>
        <CardContent className="pt-6">
          <Skeleton className="h-[260px] w-full" />
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[0, 1].map((i) => (
          <Card key={i}>
            <CardContent className="flex flex-col gap-2 pt-6">
              <Skeleton className="mb-2 h-4 w-2/5" />
              {[0, 1, 2, 3].map((j) => (
                <Skeleton key={j} className="h-3 w-full" />
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

/** 조회 실패: 안내 + 다시 시도 */
export function DashboardError({ onRetry }: { onRetry: () => void }) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
        <TriangleAlert className="size-7 text-muted-foreground" />
        <div>
          <p className="text-sm">데이터를 불러오지 못했습니다.</p>
          <p className="text-xs text-muted-foreground">
            잠시 후 다시 시도해 주세요.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw />
          다시 시도
        </Button>
      </CardContent>
    </Card>
  );
}
