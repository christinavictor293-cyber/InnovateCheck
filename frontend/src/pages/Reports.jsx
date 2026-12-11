import { useState, useEffect } from 'react'
import { BarChart3 } from 'lucide-react'
import { cn } from 'cn'

import api from '@/services/api'
import MainLayout from '@/components/MainLayout'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function SimilarityBar({ value }) {
    const color =
        value >= 70 ? 'bg-destructive' :
        value >= 40 ? 'bg-amber-500' :
        'bg-primary'

    return (
        <div className="w-full bg-muted rounded-full h-2 mt-2 overflow-hidden">
            <div
                className={cn('h-2 rounded-full transition-all duration-500', color)}
                style={{ width: `${value}%` }}
            />
        </div>
    )
}

function StatusBadge({ status }) {
    const styles =
        status === 'Completed'
            ? 'bg-[#DCFCE7] text-[#15803D] border-[#15803D]/30'
            : 'bg-[#FEF3C7] text-[#B45309] border-[#B45309]/30'

    return (
        <span className={cn(
            'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
            styles
        )}>
            {status}
        </span>
    )
}

function Reports() {
    const [assessments, setAssessments] = useState([])
    const [errorMessage, setErrorMessage] = useState('')
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const loadReports = async () => {
            try {
                const response = await api.get('/assessments')

                setAssessments(
                    response.data.assessments || []
                )
            }
            catch (error) {
                setErrorMessage(
                    error.response?.data?.message ||
                    'Unable to load reports'
                )
            }
            finally {
                setIsLoading(false)
            }
        }

        loadReports()
    }, [])

    return (
        <MainLayout>
            <div className="space-y-8">
                <PageHeader
                    title="Assessment Reports"
                    description="View your previous project similarity reports."
                />

                {errorMessage && (
                    <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                        {errorMessage}
                    </div>
                )}

                {isLoading ? (
                    <LoadingSkeleton rows={3} />
                ) : assessments.length === 0 ? (
                    <EmptyState
                        icon={BarChart3}
                        title="No reports available"
                        description="Run an assessment first to see reports here."
                    />
                ) : (
                    <div className="space-y-6">
                        {assessments.map((assessment) => (
                            <Card key={assessment._id}>
                                <CardHeader>
                                    <div className="flex items-start justify-between gap-3 flex-wrap">
                                        <div>
                                            <CardTitle>
                                                {assessment.idea?.title || 'Idea unavailable'}
                                            </CardTitle>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {new Date(assessment.createdAt).toLocaleDateString('en-US', {
                                                    year: 'numeric', month: 'long', day: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                        <StatusBadge status={assessment.status} />
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-5">
                                    {/* Overall Similarity */}
                                    <div>
                                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                            Overall Similarity
                                        </p>
                                        <p className="text-3xl font-bold text-primary mt-1">
                                            {assessment.overallSimilarity}%
                                        </p>
                                        <SimilarityBar value={assessment.overallSimilarity} />
                                    </div>

                                    {/* Compared Ideas */}
                                    <div>
                                        <p className="text-sm font-semibold mb-3">
                                            Compared Ideas ({assessment.comparedIdeas.length})
                                        </p>

                                        {assessment.comparedIdeas.length === 0 ? (
                                            <p className="text-sm text-muted-foreground">
                                                No other ideas were available for comparison.
                                            </p>
                                        ) : (
                                            <div className="space-y-3">
                                                {assessment.comparedIdeas.map(
                                                    (comparison, index) => (
                                                        <div
                                                            key={comparison.idea?._id || index}
                                                            className="rounded-lg border bg-muted/30 p-4"
                                                        >
                                                            <div className="flex items-start justify-between gap-2 flex-wrap">
                                                                <div className="min-w-0">
                                                                    <p className="text-sm font-medium">
                                                                        {comparison.idea?.title ||
                                                                            `Compared Idea ${index + 1}`}
                                                                    </p>
                                                                    {comparison.idea?.description && (
                                                                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                                                            {comparison.idea.description}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                                <span className="text-xl font-bold text-primary shrink-0">
                                                                    {comparison.similarityPercentage}%
                                                                </span>
                                                            </div>

                                                            <SimilarityBar value={comparison.similarityPercentage} />

                                                            {comparison.matchingFeatures.length > 0 && (
                                                                <div className="mt-3">
                                                                    <p className="text-xs font-medium text-muted-foreground mb-1.5">
                                                                        Matching Features
                                                                    </p>
                                                                    <div className="flex flex-wrap gap-1.5">
                                                                        {comparison.matchingFeatures.map(
                                                                            (feature, featureIndex) => (
                                                                                <span
                                                                                    key={featureIndex}
                                                                                    className="inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
                                                                                >
                                                                                    {feature}
                                                                                </span>
                                                                            )
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {comparison.matchingFeatures.length === 0 && (
                                                                <p className="text-xs text-muted-foreground mt-2">
                                                                    No matching features.
                                                                </p>
                                                            )}
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Footer meta */}
                                    <div className="flex items-center gap-4 border-t pt-3 text-xs text-muted-foreground">
                                        <span>Status: <span className="font-medium text-foreground">{assessment.status}</span></span>
                                        <span>Total compared: <span className="font-medium text-foreground">{assessment.comparedIdeas.length}</span></span>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </MainLayout>
    )
}

export default Reports
