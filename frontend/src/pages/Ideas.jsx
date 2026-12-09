
import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import api from '@/services/api'
import MainLayout from '@/components/MainLayout'

import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const ideaSchema = z.object({
    title: z.string().min(3, 'Title is required'),
    description: z.string().min(10, 'Description is required'),
    features: z.string().min(1, 'Enter at least one feature'),
    category: z.string().min(1, 'Category is required')
})

function Ideas() {
    const [ideas, setIdeas] = useState([])
    const [message, setMessage] = useState('')
    const [errorMessage, setErrorMessage] = useState('')

    const [viewMode, setViewMode] = useState('all')
    const [search, setSearch] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('')
    const [editingId, setEditingId] = useState(null)

    const [aiAnalysis, setAiAnalysis] = useState(null)
    const [aiLoading, setAiLoading] = useState(false)
    const [aiError, setAiError] = useState('')

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(ideaSchema),
        defaultValues: {
            title: '',
            description: '',
            features: '',
            category: 'General'
        }
    })

    // Load ideas
    const loadIdeas = async (mode = viewMode) => {
        try {
            setErrorMessage('')

            let response

            if (mode === 'my') {
                response = await api.get('/ideas/my-ideas')
            }
            else {
                response = await api.get('/ideas', {
                    params: {
                        search,
                        category: categoryFilter
                    }
                })
            }

            setIdeas(response.data.ideas || [])
        }
        catch (error) {
            setErrorMessage(
                error.response?.data?.message ||
                'Unable to load ideas'
            )
        }
    }

    useEffect(() => {
        loadIdeas(viewMode)
    }, [viewMode])

    // Create or update an idea
    const onSubmit = async (data) => {
        try {
            setMessage('')
            setErrorMessage('')

            const ideaData = {
                ...data,
                features: data.features
                    .split(',')
                    .map((feature) => feature.trim())
                    .filter((feature) => feature !== '')
            }

            let response

            if (editingId) {
                response = await api.put(
                    `/ideas/${editingId}`,
                    ideaData
                )
            }
            else {
                response = await api.post('/ideas', ideaData)
            }

            setMessage(
                response.data.message ||
                'Operation successful'
            )

            reset()
            setEditingId(null)

            await loadIdeas()
        }
        catch (error) {
            setErrorMessage(
                error.response?.data?.message ||
                'Unable to save idea'
            )
        }
    }

    // Edit an idea
    const handleEdit = (idea) => {
        setEditingId(idea._id)

        reset({
            title: idea.title,
            description: idea.description,
            features: idea.features.join(', '),
            category: idea.category
        })

        setMessage('')
        setErrorMessage('')
    }

    // Cancel editing
    const cancelEdit = () => {
        setEditingId(null)

        reset({
            title: '',
            description: '',
            features: '',
            category: 'General'
        })
    }

    // Delete an idea
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this idea?'
        )

        if (!confirmDelete) {
            return
        }

        try {
            setMessage('')
            setErrorMessage('')

            const response = await api.delete(`/ideas/${id}`)

            setMessage(
                response.data.message ||
                'Idea deleted successfully'
            )

            await loadIdeas()
        }
        catch (error) {
            setErrorMessage(
                error.response?.data?.message ||
                'Unable to delete idea'
            )
        }
    }

    // Generate AI analysis
    const handleAIAnalysis = async (idea) => {
        try {
            setAiAnalysis(null)
            setAiError('')
            setAiLoading(true)

            const response = await api.post('/ai/analyze', {
                ideaTitle: idea.title,
                ideaDescription: idea.description,
                features: idea.features
            })

            setAiAnalysis({
                title: idea.title,
                analysis: response.data.analysis
            })
        }
        catch (error) {
            setAiError(
                error.response?.data?.message ||
                'Unable to generate AI analysis'
            )
        }
        finally {
            setAiLoading(false)
        }
    }

    // Apply search and category filter
    const handleSearch = () => {
        loadIdeas()
    }

    // Clear search and category filter
    const clearFilters = () => {
        setSearch('')
        setCategoryFilter('')

        if (viewMode === 'all') {
            api.get('/ideas')
                .then((response) => {
                    setIdeas(response.data.ideas || [])
                })
                .catch(() => {
                    setErrorMessage('Unable to load ideas')
                })
        }
        else {
            loadIdeas('my')
        }
    }

    // Filter own ideas on the frontend
    const visibleIdeas = ideas.filter((idea) => {
        const matchesSearch =
            idea.title.toLowerCase().includes(search.toLowerCase()) ||
            idea.description.toLowerCase().includes(search.toLowerCase())

        const matchesCategory =
            categoryFilter === '' ||
            idea.category?.toLowerCase() === categoryFilter.toLowerCase()

        return matchesSearch && matchesCategory
    })

    return (
        <MainLayout>
            <div className="space-y-8">

                <div>
                    <h1 className="text-3xl font-bold">
                        Project Ideas
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Submit and manage your project ideas.
                    </p>
                </div>

                {/* Add or Edit Idea Form */}
                <Card>
                    <CardHeader>
                        <CardTitle>
                            {editingId ? 'Edit Idea' : 'Add New Idea'}
                        </CardTitle>
                    </CardHeader>

                    <CardContent>
                        <form
                            onSubmit={handleSubmit(onSubmit)}
                            className="space-y-5"
                        >
                            <div className="space-y-2">
                                <Label htmlFor="title">
                                    Project Title
                                </Label>

                                <Input
                                    id="title"
                                    placeholder="Enter project title"
                                    {...register('title')}
                                />

                                {errors.title && (
                                    <p className="text-sm text-red-500">
                                        {errors.title.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">
                                    Description
                                </Label>

                                <textarea
                                    id="description"
                                    className="w-full min-h-28 border rounded-md p-3 text-sm"
                                    placeholder="Describe your project idea"
                                    {...register('description')}
                                />

                                {errors.description && (
                                    <p className="text-sm text-red-500">
                                        {errors.description.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="features">
                                    Features
                                </Label>

                                <Input
                                    id="features"
                                    placeholder="Attendance, Notifications, Timetable"
                                    {...register('features')}
                                />

                                <p className="text-xs text-slate-500">
                                    Separate each feature using a comma.
                                </p>

                                {errors.features && (
                                    <p className="text-sm text-red-500">
                                        {errors.features.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="category">
                                    Category
                                </Label>

                                <Input
                                    id="category"
                                    placeholder="Education, Healthcare, etc."
                                    {...register('category')}
                                />

                                {errors.category && (
                                    <p className="text-sm text-red-500">
                                        {errors.category.message}
                                    </p>
                                )}
                            </div>

                            <div className="flex gap-3">
                                <Button
                                    type="submit"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting
                                        ? 'Saving...'
                                        : editingId
                                            ? 'Update Idea'
                                            : 'Add Idea'}
                                </Button>

                                {editingId && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={cancelEdit}
                                    >
                                        Cancel
                                    </Button>
                                )}
                            </div>
                        </form>

                        {message && (
                            <p className="text-green-600 mt-4">
                                {message}
                            </p>
                        )}

                        {errorMessage && (
                            <p className="text-red-500 mt-4">
                                {errorMessage}
                            </p>
                        )}
                    </CardContent>
                </Card>

                {/* Search and Filter */}
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Search and Filter Ideas
                        </CardTitle>
                    </CardHeader>

                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Input
                                placeholder="Search project title or description"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            <Input
                                placeholder="Filter by category"
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                            />

                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    onClick={handleSearch}
                                >
                                    Search
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={clearFilters}
                                >
                                    Clear
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Idea View Selection */}
                <div className="flex flex-wrap gap-3">
                    <Button
                        variant={viewMode === 'all' ? 'default' : 'outline'}
                        onClick={() => setViewMode('all')}
                    >
                        All Ideas
                    </Button>

                    <Button
                        variant={viewMode === 'my' ? 'default' : 'outline'}
                        onClick={() => setViewMode('my')}
                    >
                        My Ideas
                    </Button>
                </div>

                {/* AI Analysis Result */}
                {aiLoading && (
                    <Card>
                        <CardContent className="p-6">
                            Generating AI analysis. Please wait...
                        </CardContent>
                    </Card>
                )}

                {aiError && (
                    <p className="text-red-500">{aiError}</p>
                )}

                {aiAnalysis && (
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                AI Analysis: {aiAnalysis.title}
                            </CardTitle>
                        </CardHeader>

                        <CardContent>
                            <p className="whitespace-pre-wrap text-sm leading-7">
                                {aiAnalysis.analysis}
                            </p>

                            <Button
                                className="mt-4"
                                variant="outline"
                                onClick={() => setAiAnalysis(null)}
                            >
                                Close Analysis
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {/* Display Ideas */}
                <div>
                    <h2 className="text-xl font-bold mb-4">
                        {viewMode === 'my' ? 'My Ideas' : 'Existing Ideas'}
                        {' '}({visibleIdeas.length})
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {visibleIdeas.map((idea) => (
                            <Card key={idea._id}>
                                <CardHeader>
                                    <CardTitle>
                                        {idea.title}
                                    </CardTitle>
                                </CardHeader>

                                <CardContent>
                                    <p className="text-sm text-slate-600">
                                        {idea.description}
                                    </p>

                                    <p className="text-sm font-semibold mt-3">
                                        Category: {idea.category}
                                    </p>

                                    <div className="mt-3">
                                        <p className="text-sm font-semibold">
                                            Features:
                                        </p>

                                        <ul className="list-disc ml-5 text-sm text-slate-600">
                                            {idea.features.map((feature, index) => (
                                                <li key={index}>
                                                    {feature}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className="flex flex-wrap gap-3 mt-5">
                                        <Button
                                            onClick={() => handleAIAnalysis(idea)}
                                            disabled={aiLoading}
                                        >
                                            {aiLoading ? 'Analyzing...' : 'AI Analysis'}
                                        </Button>

                                        {viewMode === 'my' && (
                                            <>
                                                <Button
                                                    variant="outline"
                                                    onClick={() => handleEdit(idea)}
                                                >
                                                    Edit
                                                </Button>

                                                <Button
                                                    variant="destructive"
                                                    onClick={() => handleDelete(idea._id)}
                                                >
                                                    Delete
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {visibleIdeas.length === 0 && (
                        <p className="text-slate-500 text-center py-8">
                            No ideas found.
                        </p>
                    )}
                </div>
            </div>
        </MainLayout>
    )
}

export default Ideas
