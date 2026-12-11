import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Lightbulb, Search, X, Sparkles, Pencil, Trash2 } from 'lucide-react'

import api from '@/services/api'
import MainLayout from '@/components/MainLayout'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
                <PageHeader
                    title="Project Ideas"
                    description="Submit and manage your project ideas."
                />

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
                            className="space-y-4"
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="title">Project Title</Label>
                                    <Input
                                        id="title"
                                        placeholder="Enter project title"
                                        {...register('title')}
                                    />
                                    {errors.title && (
                                        <p className="text-xs text-destructive">{errors.title.message}</p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="category">Category</Label>
                                    <Input
                                        id="category"
                                        placeholder="Education, Healthcare, etc."
                                        {...register('category')}
                                    />
                                    {errors.category && (
                                        <p className="text-xs text-destructive">{errors.category.message}</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="description">Description</Label>
                                <textarea
                                    id="description"
                                    className="w-full min-h-24 rounded-lg border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:border-ring transition-colors resize-none"
                                    placeholder="Describe your project idea"
                                    {...register('description')}
                                />
                                {errors.description && (
                                    <p className="text-xs text-destructive">{errors.description.message}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="features">Features</Label>
                                <Input
                                    id="features"
                                    placeholder="Attendance, Notifications, Timetable"
                                    {...register('features')}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Separate each feature using a comma.
                                </p>
                                {errors.features && (
                                    <p className="text-xs text-destructive">{errors.features.message}</p>
                                )}
                            </div>

                            <div className="flex gap-2 pt-1">
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting
                                        ? 'Saving…'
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
                            <p className="text-sm text-[#15803D] mt-4 font-medium">{message}</p>
                        )}
                        {errorMessage && (
                            <p className="text-sm text-destructive mt-4">{errorMessage}</p>
                        )}
                    </CardContent>
                </Card>

                {/* Search and Filter */}
                <div className="flex flex-wrap gap-2 items-end">
                    <div className="relative flex-1 min-w-48">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
                        <Input
                            className="pl-8"
                            placeholder="Search title or description…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <Input
                        className="flex-1 min-w-36"
                        placeholder="Filter by category"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                    />

                    <Button type="button" onClick={handleSearch} size="sm">
                        Search
                    </Button>

                    <Button type="button" variant="outline" size="sm" onClick={clearFilters} className="gap-1">
                        <X className="size-3" /> Clear
                    </Button>
                </div>

                {/* View toggle */}
                <div className="flex gap-2">
                    <Button
                        variant={viewMode === 'all' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setViewMode('all')}
                    >
                        All Ideas
                    </Button>

                    <Button
                        variant={viewMode === 'my' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setViewMode('my')}
                    >
                        My Ideas
                    </Button>
                </div>

                {/* AI Analysis Result */}
                {aiLoading && (
                    <Card>
                        <CardContent className="flex items-center gap-3 py-5">
                            <span className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin shrink-0" />
                            <span className="text-sm text-muted-foreground">Generating AI analysis…</span>
                        </CardContent>
                    </Card>
                )}

                {aiError && (
                    <p className="text-sm text-destructive">{aiError}</p>
                )}

                {aiAnalysis && (
                    <Card className="border-primary/20 bg-primary/5">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Sparkles className="size-4 text-primary" />
                                AI Analysis: {aiAnalysis.title}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="whitespace-pre-wrap text-sm leading-7 text-foreground">
                                {aiAnalysis.analysis}
                            </p>
                            <Button
                                className="mt-4"
                                variant="outline"
                                size="sm"
                                onClick={() => setAiAnalysis(null)}
                            >
                                Close Analysis
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {/* Ideas grid */}
                <div>
                    <p className="text-sm font-medium text-muted-foreground mb-4">
                        {viewMode === 'my' ? 'My Ideas' : 'All Ideas'} &mdash; {visibleIdeas.length} result{visibleIdeas.length !== 1 ? 's' : ''}
                    </p>

                    {visibleIdeas.length === 0 ? (
                        <EmptyState
                            icon={Lightbulb}
                            title="No ideas found"
                            description="Try adjusting your search or filters, or add a new idea above."
                        />
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {visibleIdeas.map((idea) => (
                                <Card key={idea._id} className="hover:shadow-md transition-shadow">
                                    <CardHeader>
                                        <div className="flex items-start justify-between gap-2">
                                            <CardTitle className="text-sm leading-snug">
                                                {idea.title}
                                            </CardTitle>
                                            <span className="shrink-0 inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                                {idea.category}
                                            </span>
                                        </div>
                                    </CardHeader>

                                    <CardContent className="space-y-3">
                                        <p className="text-sm text-muted-foreground line-clamp-3">
                                            {idea.description}
                                        </p>

                                        {idea.features.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5">
                                                {idea.features.map((feature, index) => (
                                                    <span
                                                        key={index}
                                                        className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
                                                    >
                                                        {feature}
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        <div className="flex flex-wrap gap-2 pt-1">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleAIAnalysis(idea)}
                                                disabled={aiLoading}
                                                className="gap-1.5"
                                            >
                                                <Sparkles className="size-3" />
                                                {aiLoading ? 'Analyzing…' : 'AI Analysis'}
                                            </Button>

                                            {viewMode === 'my' && (
                                                <>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handleEdit(idea)}
                                                        className="gap-1.5"
                                                    >
                                                        <Pencil className="size-3" />
                                                        Edit
                                                    </Button>

                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() => handleDelete(idea._id)}
                                                        className="gap-1.5"
                                                    >
                                                        <Trash2 className="size-3" />
                                                        Delete
                                                    </Button>
                                                </>
                                            )}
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

export default Ideas
