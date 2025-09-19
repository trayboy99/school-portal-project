"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Plus, Edit, Trash2, Save, X } from "lucide-react"

interface GradeScale {
  id: number
  grade: string
  lower_limit: number
  upper_limit: number
  remark: string
  created_at?: string
  updated_at?: string
}

export function GradingSystemSection() {
  const [gradeScales, setGradeScales] = useState<GradeScale[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [editingId, setEditingId] = useState<number | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    grade: "",
    lower_limit: "",
    upper_limit: "",
    remark: "",
  })

  useEffect(() => {
    loadGradeScales()
  }, [])

  const loadGradeScales = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/grading-system")
      if (response.ok) {
        const data = await response.json()
        setGradeScales(data.gradeScales || [])
      } else {
        setMessage("Failed to load grading system")
      }
    } catch (error) {
      console.error("Error loading grade scales:", error)
      setMessage("Error loading grading system")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.grade || !formData.lower_limit || !formData.upper_limit || !formData.remark) {
      setMessage("All fields are required")
      return
    }

    const lowerLimit = Number(formData.lower_limit)
    const upperLimit = Number(formData.upper_limit)

    if (lowerLimit < 0 || lowerLimit > 100 || upperLimit < 0 || upperLimit > 100) {
      setMessage("Limits must be between 0 and 100")
      return
    }

    if (lowerLimit >= upperLimit) {
      setMessage("Lower limit must be less than upper limit")
      return
    }

    setSaving(true)
    try {
      const url = editingId ? `/api/admin/grading-system/${editingId}` : "/api/admin/grading-system"
      const method = editingId ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          grade: formData.grade.toUpperCase(),
          lower_limit: lowerLimit,
          upper_limit: upperLimit,
          remark: formData.remark,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        setMessage(editingId ? "Grade scale updated successfully" : "Grade scale created successfully")
        resetForm()
        loadGradeScales()
      } else {
        setMessage(result.error || "Failed to save grade scale")
      }
    } catch (error) {
      console.error("Error saving grade scale:", error)
      setMessage("Error saving grade scale")
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (gradeScale: GradeScale) => {
    setEditingId(gradeScale.id)
    setFormData({
      grade: gradeScale.grade,
      lower_limit: gradeScale.lower_limit.toString(),
      upper_limit: gradeScale.upper_limit.toString(),
      remark: gradeScale.remark,
    })
    setShowAddForm(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this grade scale?")) {
      return
    }

    setSaving(true)
    try {
      const response = await fetch(`/api/admin/grading-system/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setMessage("Grade scale deleted successfully")
        loadGradeScales()
      } else {
        const result = await response.json()
        setMessage(result.error || "Failed to delete grade scale")
      }
    } catch (error) {
      console.error("Error deleting grade scale:", error)
      setMessage("Error deleting grade scale")
    } finally {
      setSaving(false)
    }
  }

  const resetForm = () => {
    setFormData({
      grade: "",
      lower_limit: "",
      upper_limit: "",
      remark: "",
    })
    setEditingId(null)
    setShowAddForm(false)
    setMessage("")
  }

  const getGradeBadgeVariant = (grade: string) => {
    switch (grade) {
      case "A":
        return "default"
      case "B":
        return "secondary"
      case "C":
        return "outline"
      case "D":
        return "outline"
      case "E":
        return "outline"
      default:
        return "destructive"
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading grading system...
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Grading System Configuration</CardTitle>
          <CardDescription>
            Configure the grading scale used for student assessments. Define grade letters, mark ranges, and remarks.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {message && (
            <Alert>
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          )}

          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Current Grading Scale</h3>
            <Button onClick={() => setShowAddForm(!showAddForm)} variant={showAddForm ? "outline" : "default"}>
              {showAddForm ? (
                <>
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Grade
                </>
              )}
            </Button>
          </div>

          {showAddForm && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{editingId ? "Edit Grade Scale" : "Add New Grade Scale"}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="grade">Grade</Label>
                      <Input
                        id="grade"
                        value={formData.grade}
                        onChange={(e) => setFormData({ ...formData, grade: e.target.value.toUpperCase() })}
                        placeholder="A, B, C, etc."
                        maxLength={2}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lower_limit">Lower Limit (%)</Label>
                      <Input
                        id="lower_limit"
                        type="number"
                        min="0"
                        max="100"
                        value={formData.lower_limit}
                        onChange={(e) => setFormData({ ...formData, lower_limit: e.target.value })}
                        placeholder="80"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="upper_limit">Upper Limit (%)</Label>
                      <Input
                        id="upper_limit"
                        type="number"
                        min="0"
                        max="100"
                        value={formData.upper_limit}
                        onChange={(e) => setFormData({ ...formData, upper_limit: e.target.value })}
                        placeholder="100"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="remark">Remark</Label>
                      <Input
                        id="remark"
                        value={formData.remark}
                        onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                        placeholder="Excellent, Good, etc."
                        required
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" disabled={saving}>
                      {saving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          {editingId ? "Update Grade" : "Add Grade"}
                        </>
                      )}
                    </Button>
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {gradeScales.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Grade</TableHead>
                    <TableHead>Range (%)</TableHead>
                    <TableHead>Remark</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {gradeScales.map((scale) => (
                    <TableRow key={scale.id}>
                      <TableCell>
                        <Badge variant={getGradeBadgeVariant(scale.grade)}>{scale.grade}</Badge>
                      </TableCell>
                      <TableCell>
                        {scale.lower_limit}% - {scale.upper_limit}%
                      </TableCell>
                      <TableCell>{scale.remark}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(scale)} disabled={saving}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(scale.id)} disabled={saving}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground mb-4">No grading scales configured yet.</p>
                <Button onClick={() => setShowAddForm(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Grade Scale
                </Button>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
