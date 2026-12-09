
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

import api from '@/services/api'
import MainLayout from '@/components/MainLayout'

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from '@/components/ui/card'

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

                <div>
                    <h1 className="text-3xl font-bold">
                        Dashboard
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Welcome to InnovateCheck.
                    </p>
                </div>

                {errorMessage && (
                    <p className="text-red-500">
                        {errorMessage}
                    </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Ideas Available
                            </CardTitle>
                        </CardHeader>

                        <CardContent>
                            <p className="text-4xl font-bold text-blue-600">
                                {ideas.length}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Completed Assessments
                            </CardTitle>
                        </CardHeader>

                        <CardContent>
                            <p className="text-4xl font-bold text-blue-600">
                                {completedAssessments.length}
                            </p>
                        </CardContent>
                    </Card>

                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            Recent Ideas
                        </CardTitle>
                    </CardHeader>

                    <CardContent>
                        {ideas.length === 0 ? (
                            <p className="text-slate-500">
                                No ideas available.
                            </p>
                        ) : (
                            ideas.slice(0, 5).map((idea) => (
                                <div
                                    key={idea._id}
                                    className="border-b py-3 last:border-0"
                                >
                                    <p className="font-semibold">
                                        {idea.title}
                                    </p>

                                    <p className="text-sm text-slate-500">
                                        {idea.category}
                                    </p>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>

                <div className="flex flex-wrap gap-4">

                    <Link
                        to="/ideas"
                        className="text-blue-600 font-semibold hover:underline"
                    >
                        Manage Ideas
                    </Link>

                    <Link
                        to="/assessments"
                        className="text-blue-600 font-semibold hover:underline"
                    >
                        View Assessments
                    </Link>

                    <Link
                        to="/reports"
                        className="text-blue-600 font-semibold hover:underline"
                    >
                        View Reports
                    </Link>

                    <Link
                        to="/workspace"
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                        Live Workspace
                    </Link>

                </div>

            </div>

        </MainLayout>
    )
}

export default Dashboard
