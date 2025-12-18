'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Circle, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface Stage {
  id: number;
  stageCode: string;
  stageName: string;
  category: string;
}

interface FileStage {
  id: number;
  date?: string;
  startDate?: string;
  completedDate?: string;
  status?: string;
  remarks?: string;
  stage: Stage;
}

interface AllStage extends Stage {
  fileStage?: FileStage;
  isCompleted: boolean;
  isCurrent: boolean;
  isPending: boolean;
}

interface ProgressTimelineProps {
  fileType: string;
  fileStages: FileStage[];
  allStages: Stage[];
}

export function ProgressTimeline({ fileType, fileStages, allStages }: ProgressTimelineProps) {
  // Map file stages to all stages
  const timelineStages: AllStage[] = allStages.map((masterStage) => {
    const fileStage = fileStages.find(
      (fs) => fs.stage.stageCode === masterStage.stageCode
    );

    const isCompleted = fileStage?.status === 'Completed';
    const isCurrent = fileStage?.status === 'In Progress';
    const isPending = !fileStage || fileStage.status === 'Pending';

    return {
      ...masterStage,
      fileStage,
      isCompleted,
      isCurrent,
      isPending,
    };
  });

  function formatDate(date?: string) {
    if (!date) return null;
    try {
      return format(new Date(date), 'dd MMM yyyy');
    } catch {
      return null;
    }
  }

  function getStageIcon(stage: AllStage) {
    if (stage.isCompleted) {
      return <Check className="h-5 w-5 text-white" />;
    }
    if (stage.isCurrent) {
      return <Clock className="h-5 w-5 text-white" />;
    }
    return <Circle className="h-5 w-5 text-gray-400" />;
  }

  function getStageColor(stage: AllStage) {
    if (stage.isCompleted) return 'bg-green-500';
    if (stage.isCurrent) return 'bg-blue-500';
    return 'bg-gray-300';
  }

  function getConnectorColor(index: number) {
    const stage = timelineStages[index];
    if (stage.isCompleted) return 'bg-green-500';
    return 'bg-gray-300';
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Progress Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-0">
          {timelineStages.map((stage, index) => (
            <div key={stage.id} className="relative">
              {/* Stage Row */}
              <div
                className={cn(
                  'flex items-start gap-4 py-4',
                  stage.isCurrent && 'bg-blue-50 -mx-4 px-4 rounded-lg'
                )}
              >
                {/* Icon Column */}
                <div className="relative flex flex-col items-center">
                  {/* Stage Icon */}
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full',
                      getStageColor(stage)
                    )}
                  >
                    {getStageIcon(stage)}
                  </div>

                  {/* Connector Line */}
                  {index < timelineStages.length - 1 && (
                    <div
                      className={cn(
                        'w-0.5 h-full min-h-[40px] mt-2',
                        getConnectorColor(index)
                      )}
                    />
                  )}
                </div>

                {/* Content Column */}
                <div className="flex-1 pb-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      {/* Stage Name */}
                      <div className="flex items-center gap-2">
                        <h4
                          className={cn(
                            'font-medium',
                            stage.isCompleted && 'text-green-700',
                            stage.isCurrent && 'text-blue-700 font-semibold',
                            stage.isPending && 'text-gray-500'
                          )}
                        >
                          {stage.stageName}
                        </h4>
                        <Badge variant="outline" className="text-xs">
                          {stage.stageCode}
                        </Badge>
                      </div>

                      {/* Dates */}
                      {stage.fileStage && (
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          {stage.fileStage.startDate && (
                            <span>Started: {formatDate(stage.fileStage.startDate)}</span>
                          )}
                          {stage.fileStage.completedDate && (
                            <span>Completed: {formatDate(stage.fileStage.completedDate)}</span>
                          )}
                        </div>
                      )}

                      {/* Remarks */}
                      {stage.fileStage?.remarks && (
                        <p className="text-sm text-muted-foreground italic">
                          {stage.fileStage.remarks}
                        </p>
                      )}

                      {/* Pending Status */}
                      {stage.isPending && !stage.fileStage && (
                        <p className="text-sm text-gray-400">Not started</p>
                      )}
                    </div>

                    {/* Status Badge */}
                    <div>
                      {stage.isCompleted && (
                        <Badge className="bg-green-100 text-green-800 border-green-200">
                          Completed
                        </Badge>
                      )}
                      {stage.isCurrent && (
                        <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                          In Progress
                        </Badge>
                      )}
                      {stage.isPending && (
                        <Badge variant="outline" className="text-gray-500">
                          Pending
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
