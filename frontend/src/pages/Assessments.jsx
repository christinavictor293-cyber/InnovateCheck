
import { useState, useEffect } from 'react'

import api from '@/services/api'
import MainLayout from '@/components/MainLayout'

import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from '@/components/ui/card'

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

                <div>
                    <h1 className="text-3xl font-bold">
                        Idea Assessments
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Compare your project ideas with existing ideas.
                    </p>
                </div>

                {/* Run Assessment */}
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Run New Assessment
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-5">

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Select Project Idea
                            </label>

                            <select
                                value={selectedIdea}
                                onChange={(event) =>
                                    setSelectedIdea(event.target.value)
                                }
                                className="w-full border rounded-md p-3 bg-white"
                            >
                                <option value="">
                                    Choose an idea
                                </option>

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

                        <Button
                            onClick={runAssessment}
                            disabled={isSubmitting || ideas.length < 2}
                        >
                            {isSubmitting
                                ? 'Comparing Ideas...'
                                : 'Run Similarity Assessment'}
                        </Button>

                        {ideas.length < 2 && (
                            <p className="text-sm text-amber-600">
                                At least two ideas are required for comparison.
                            </p>
                        )}

                        {message && (
                            <p className="text-green-600">
                                {message}
                            </p>
                        )}

                        {errorMessage && (
                            <p className="text-red-500">
                                {errorMessage}
                            </p>
                        )}

                    </CardContent>
                </Card>

                {/* Current Assessment Result */}
                {currentAssessment && (
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Assessment Result
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-6">

                            <div>
                                <p className="text-sm text-slate-500">
                                    Overall Similarity
                                </p>

                                <p className="text-4xl font-bold text-blue-600">
                                    {currentAssessment.overallSimilarity}%
                                </p>

                                <div className="w-full bg-slate-200 rounded-full h-3 mt-3">
                                    <div
                                        className="bg-blue-600 h-3 rounded-full"
                                        style={{
                                            width: `${currentAssessment.overallSimilarity}%`
                                        }}
                                    />
                                </div>
                            </div>

                            <div>
                                <p className="font-semibold mb-3">
                                    Compared Ideas
                                </p>

                                {currentAssessment.comparedIdeas.length === 0 ? (
                                    <p className="text-slate-500">
                                        No other ideas were available for comparison.
                                    </p>
                                ) : (
                                    currentAssessment.comparedIdeas.map(
                                        (comparison, index) => (
                                            <div
                                                key={comparison.idea || index}
                                                className="border rounded-md p-4 mb-4 bg-white"
                                            >
                                                <p className="font-semibold">
                                                    {ideas.find(
                                                        (idea) =>
                                                            idea._id === comparison.idea
                                                    )?.title || `Compared Idea ${index + 1}`}
                                                </p>

                                                <p className="text-2xl font-bold text-blue-600 mt-2">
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

                                                <p className="text-sm font-medium mt-4">
                                                    Matching Features
                                                </p>

                                                {comparison.matchingFeatures.length === 0 ? (
                                                    <p className="text-sm text-slate-500 mt-1">
                                                        No matching features found.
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

                            <p className="text-sm text-green-600 font-medium">
                                Status: {currentAssessment.status}
                            </p>

                        </CardContent>
                    </Card>
                )}

                {/* Assessment History */}
                <div>
                    <h2 className="text-xl font-bold mb-4">
                        Assessment History
                    </h2>

                    {assessments.length === 0 ? (
                        <p className="text-slate-500">
                            No previous assessments found.
                        </p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                            {assessments.map((assessment) => (
                                <Card key={assessment._id}>
                                    <CardHeader>
                                        <CardTitle>
                                            {assessment.idea?.title || 'Idea unavailable'}
                                        </CardTitle>
                                    </CardHeader>

                                    <CardContent>
                                        <p className="text-2xl font-bold text-blue-600">
                                            {assessment.overallSimilarity}%
                                        </p>

                                        <p className="text-sm text-slate-500 mt-2">
                                            Compared with {assessment.comparedIdeas.length} ideas
                                        </p>

                                        <p className="text-sm text-slate-500 mt-1">
                                            Status: {assessment.status}
                                        </p>

                                        <p className="text-sm text-slate-500 mt-1">
                                            {new Date(
                                                assessment.createdAt
                                            ).toLocaleDateString()}
                                        </p>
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
