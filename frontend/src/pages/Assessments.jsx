import { useState, useEffect } from 'react'
import { ClipboardCheck, AlertCircle } from 'lucide-react'
import { cn } from 'cn'

import api from '@/services/api'
import MainLayout from '@/components/MainLayout'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'

import { Button } from '@/components/ui/button'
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

function Assessments() {
    const [ideas, setIdeas] = useState([])
    const [assessments, setAssessments] = useState([])
    const [selectedIdea, setSelectedIdea] = useState('')
    const [currentAssessment, setCurrentAssessment] = useState(null)
    const [errorMessage, setErrorMessage] = useState('')
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const loadData = async () => {
        try {
            const ideaResponse = await api.get('/ideas')
            const assessmentResponse = await api.get('/assessments')

            setIdeas(ideaResponse.data.ideas || [])
            setAssessments(assessmentResponse.data.assessments || [])
        }
        catch (error) {
            setErrorMessage(
                error.response?.data?.message ||
                'Unable to load assessment data'
            )
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    const runAssessment = async () => {
        if (!selectedIdea) {
            setErrorMessage('Please select an idea first')
            return
        }

        try {
            setIsSubmitting(true)
            setErrorMessage('')
            setMessage('')
            setCurrentAssessment(null)

            const response = await api.post('/assessments', {
                ideaId: selectedIdea
            })

            setCurrentAssessment(response.data.assessment)
            setMessage(response.data.message)

            await loadData()
        }
        catch (error) {
            setErrorMessage(
                error.response?.data?.message ||
                'Assessment failed'
            )
        }
        finally {
            setIsSubmitting(false)
        }
    }

    return (
        <MainLayout>
            <div className="space-y-8">
                <PageHeader
                    title="Idea Assessments"
                    description="Compare your project ideas with existing ideas using AI similarity analysis."
                />

                {/* Run Assessment */}
                <Card>
                    <CardHeader>
                        <CardTitle>Run New Assessment</CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium">
                                Select Project Idea
                            </label>

                            <select
                                value={selectedIdea}
                                onChange={(event) =>
                                    setSelectedIdea(event.target.value)
                                }
                                className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:border-ring transition-colors"
                            >
                                <option value="">Choose an idea…</option>

                                {ideas.map((idea) => (
                                    <option
                                        key={idea._id}
                                        value={idea._id}
                                    >
                                        {idea.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {ideas.length < 2 && (
                            <div className="flex items-center gap-2 rounded-lg border border-[#B45309]/30 bg-[#FEF3C7] px-3 py-2.5 text-sm text-[#B45309]">
                                <AlertCircle className="size-4 shrink-0" />
                                At least two ideas are required for comparison.
                            </div>
                        )}

                        <Button
                            onClick={runAssessment}
                            disabled={isSubmitting || ideas.length < 2}
                            className="gap-1.5"
                        >
                            {isSubmitting ? (
                                <>
                                    <span className="h-3.5 w-3.5 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                                    Comparing Ideas…
                                </>
                            ) : (
                                <>
                                    <ClipboardCheck className="size-3.5" />
                                    Run Similarity Assessment
                                </>
                            )}
                        </Button>

                        {message && (
                            <p className="text-sm text-[#15803D] font-medium">{message}</p>
                        )}
                        {errorMessage && (
                            <p className="text-sm text-destructive">{errorMessage}</p>
                        )}
                    </CardContent>
                </Card>

                {/* Current Assessment Result */}
                {currentAssessment && (
                    <Card className="border-primary/20">
                        <CardHeader>
                            <div className="flex items-center justify-between flex-wrap gap-2">
                                <CardTitle>Assessment Result</CardTitle>
                                <StatusBadge status={currentAssessment.status} />
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-6">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Overall Similarity
                                </p>
                                <p className="text-4xl font-bold text-primary mt-1">
                                    {currentAssessment.overallSimilarity}%
                                </p>
                                <SimilarityBar value={currentAssessment.overallSimilarity} />
                            </div>

                            <div>
                                <p className="text-sm font-semibold mb-3">Compared Ideas</p>

                                {currentAssessment.comparedIdeas.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        No other ideas were available for comparison.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {currentAssessment.comparedIdeas.map(
                                            (comparison, index) => (
                                                <div
                                                    key={comparison.idea || index}
                                                    className="rounded-lg border bg-muted/30 p-4"
                                                >
                                                    <div className="flex items-center justify-between gap-2 flex-wrap">
                                                        <p className="text-sm font-medium">
                                                            {ideas.find(
                                                                (idea) =>
                                                                    idea._id === comparison.idea
                                                            )?.title || `Compared Idea ${index + 1}`}
                                                        </p>
                                                        <span className="text-lg font-bold text-primary">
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
                                                            No matching features found.
                                                        </p>
                                                    )}
                                                </div>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Assessment History */}
                <div>
                    <p className="text-sm font-medium text-muted-foreground mb-4">
                        Assessment History &mdash; {assessments.length} record{assessments.length !== 1 ? 's' : ''}
                    </p>

                    {assessments.length === 0 ? (
                        <EmptyState
                            icon={ClipboardCheck}
                            title="No assessments yet"
                            description="Run your first similarity assessment above."
                        />
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {assessments.map((assessment) => (
                                <Card key={assessment._id} className="hover:shadow-md transition-shadow">
                                    <CardHeader>
                                        <div className="flex items-start justify-between gap-2">
                                            <CardTitle className="text-sm leading-snug">
                                                {assessment.idea?.title || 'Idea unavailable'}
                                            </CardTitle>
                                            <StatusBadge status={assessment.status} />
                                        </div>
                                    </CardHeader>

                                    <CardContent className="space-y-2">
                                        <p className="text-2xl font-bold text-primary">
                                            {assessment.overallSimilarity}%
                                        </p>

                                        <SimilarityBar value={assessment.overallSimilarity} />

                                        <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
                                            <span>
                                                Compared with {assessment.comparedIdeas.length} idea{assessment.comparedIdeas.length !== 1 ? 's' : ''}
                                            </span>
                                            <span>
                                                {new Date(assessment.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </MainLayout>
    )
}

export default Assessments
