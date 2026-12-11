import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Lightbulb, ClipboardCheck, ArrowRight, Zap } from 'lucide-react'

import api from '@/services/api'
import MainLayout from '@/components/MainLayout'
import PageHeader from '@/components/ui/PageHeader'
import StatCard from '@/components/ui/StatCard'
import EmptyState from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function Dashboard() {
    const [ideas, setIdeas] = useState([])
    const [assessments, setAssessments] = useState([])
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const ideaResponse = await api.get('/ideas')
                const assessmentResponse = await api.get('/assessments')

                setIdeas(ideaResponse.data.ideas || [])
                setAssessments(assessmentResponse.data.assessments || [])
            }
            catch (error) {
                setErrorMessage(
                    error.response?.data?.message ||
                    'Unable to load dashboard data'
                )
            }
        }

        loadDashboard()
    }, [])

    const completedAssessments = assessments.filter(
        (assessment) => assessment.status === 'Completed'
    )

    return (
        <MainLayout>
            <div className="space-y-8">
                <PageHeader
                    title="Dashboard"
                    description="Welcome to InnovateCheck — your idea assessment hub."
                />

                {errorMessage && (
                    <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                        {errorMessage}
                    </div>
                )}

                {/* Stat cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <StatCard
                        title="Ideas Available"
                        value={ideas.length}
                        icon={Lightbulb}
                        description="Total project ideas in the platform"
                        accent
                    />
                    <StatCard
                        title="Completed Assessments"
                        value={completedAssessments.length}
                        icon={ClipboardCheck}
                        description="Similarity assessments finished"
                        accent
                    />
                </div>

                {/* Recent Ideas */}
                <Card>
                    <CardHeader className="flex-row items-center justify-between">
                        <CardTitle>Recent Ideas</CardTitle>
                        <Link
                            to="/ideas"
                            className="flex items-center gap-1 text-xs font-medium text-primary hover:underline underline-offset-4"
                        >
                            View all <ArrowRight className="size-3" />
                        </Link>
                    </CardHeader>

                    <CardContent>
                        {ideas.length === 0 ? (
                            <EmptyState
                                icon={Lightbulb}
                                title="No ideas yet"
                                description="Submit your first project idea to get started."
                                action={
                                    <Link to="/ideas">
                                        <Button size="sm">Add Idea</Button>
                                    </Link>
                                }
                            />
                        ) : (
                            <div className="divide-y divide-border">
                                {ideas.slice(0, 5).map((idea) => (
                                    <div
                                        key={idea._id}
                                        className="flex items-center justify-between py-3 gap-4"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium truncate">
                                                {idea.title}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {idea.category}
                                            </p>
                                        </div>
                                        <span className="shrink-0 inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                            {idea.category}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Quick actions */}
                <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
                        Quick Actions
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <Link to="/ideas">
                            <Button variant="outline" size="sm" className="gap-1.5">
                                <Lightbulb className="size-3.5" />
                                Manage Ideas
                            </Button>
                        </Link>

                        <Link to="/assessments">
                            <Button variant="outline" size="sm" className="gap-1.5">
                                <ClipboardCheck className="size-3.5" />
                                View Assessments
                            </Button>
                        </Link>

                        <Link to="/reports">
                            <Button variant="outline" size="sm" className="gap-1.5">
                                <ArrowRight className="size-3.5" />
                                View Reports
                            </Button>
                        </Link>

                        <Link to="/workspace">
                            <Button size="sm" className="gap-1.5">
                                <Zap className="size-3.5" />
                                Live Workspace
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </MainLayout>
    )
}

export default Dashboard
