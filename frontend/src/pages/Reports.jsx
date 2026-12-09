
import { useState, useEffect } from 'react'

import api from '@/services/api'
import MainLayout from '@/components/MainLayout'

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from '@/components/ui/card'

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

            <div className="space-y-6">

                <div>
                    <h1 className="text-3xl font-bold">
                        Assessment Reports
                    </h1>

                    <p className="text-slate-500 mt-2">
                        View your previous project similarity reports.
                    </p>
                </div>

                {errorMessage && (
                    <p className="text-red-500">
                        {errorMessage}
                    </p>
                )}

                {isLoading ? (
                    <p className="text-slate-500">
                        Loading reports...
                    </p>
                ) : assessments.length === 0 ? (
                    <Card>
                        <CardContent className="p-6">
                            <p className="text-slate-500">
                                No reports available. Run an assessment first.
                            </p>
                        </CardContent>
                    </Card>
                ) : (

                    <div className="space-y-6">

                        {assessments.map((assessment) => (

                            <Card key={assessment._id}>

                                <CardHeader>
                                    <CardTitle>
                                        {assessment.idea?.title || 'Idea unavailable'}
                                    </CardTitle>

                                    <p className="text-sm text-slate-500">
                                        Assessment Date: {
                                            new Date(
                                                assessment.createdAt
                                            ).toLocaleDateString()
                                        }
                                    </p>
                                </CardHeader>

                                <CardContent className="space-y-5">

                                    {/* Overall Similarity */}
                                    <div>
                                        <p className="text-sm text-slate-500">
                                            Overall Similarity
                                        </p>

                                        <p className="text-3xl font-bold text-blue-600">
                                            {assessment.overallSimilarity}%
                                        </p>

                                        <div className="w-full bg-slate-200 rounded-full h-3 mt-2">
                                            <div
                                                className="bg-blue-600 h-3 rounded-full"
                                                style={{
                                                    width: `${assessment.overallSimilarity}%`
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* Compared Ideas */}
                                    <div>
                                        <p className="font-semibold mb-3">
                                            Compared Ideas ({assessment.comparedIdeas.length})
                                        </p>

                                        {assessment.comparedIdeas.length === 0 ? (
                                            <p className="text-sm text-slate-500">
                                                No other ideas were available for comparison.
                                            </p>
                                        ) : (
                                            assessment.comparedIdeas.map(
                                                (comparison, index) => (

                                                    <div
                                                        key={comparison.idea?._id || index}
                                                        className="border rounded-md p-4 mt-3 bg-white"
                                                    >

                                                        <p className="font-semibold">
                                                            {comparison.idea?.title ||
                                                                `Compared Idea ${index + 1}`}
                                                        </p>

                                                        {comparison.idea?.description && (
                                                            <p className="text-sm text-slate-500 mt-1">
                                                                {comparison.idea.description}
                                                            </p>
                                                        )}

                                                        <p className="text-xl font-bold text-blue-600 mt-3">
                                                            {comparison.similarityPercentage}%
                                                        </p>

                                                        <div className="w-full bg-slate-200 rounded-full h-2 mt-2">
                                                            <div
                                                                className="bg-blue-600 h-2 rounded-full"
                                                                style={{
                                                                    width: `${comparison.similarityPercentage}%`
                                                                }}
                                                            />
                                                        </div>

                                                        <p className="text-sm font-semibold mt-4">
                                                            Matching Features
                                                        </p>

                                                        {comparison.matchingFeatures.length === 0 ? (
                                                            <p className="text-sm text-slate-500 mt-1">
                                                                No matching features.
                                                            </p>
                                                        ) : (
                                                            <ul className="list-disc ml-5 text-sm text-slate-600 mt-1">
                                                                {comparison.matchingFeatures.map(
                                                                    (feature, featureIndex) => (
                                                                        <li key={featureIndex}>
                                                                            {feature}
                                                                        </li>
                                                                    )
                                                                )}
                                                            </ul>
                                                        )}

                                                    </div>
                                                )
                                            )
                                        )}
                                    </div>

                                    {/* Assessment Status */}
                                    <div className="text-sm text-slate-500 border-t pt-4">
                                        <p>
                                            Status: {assessment.status}
                                        </p>

                                        <p>
                                            Total Compared Ideas: {
                                                assessment.comparedIdeas.length
                                            }
                                        </p>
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
