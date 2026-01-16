"use client"

import type React from "react"

import { useState, useCallback, useRef } from "react"
import { Upload, Download, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

const ASPECT_RATIOS = [
  { name: "Square", ratio: 1, label: "1:1", description: "Instagram Post" },
  { name: "Landscape", ratio: 16 / 9, label: "16:9", description: "YouTube, TV" },
  { name: "Wide", ratio: 4 / 3, label: "4:3", description: "Standard Photo" },
  { name: "Portrait", ratio: 9 / 16, label: "9:16", description: "Stories, Reels" },
  { name: "Tall", ratio: 3 / 4, label: "3:4", description: "Portrait Photo" },
  { name: "Twitter", ratio: 16 / 10, label: "16:10", description: "Twitter Header" },
  { name: "Banner", ratio: 3 / 1, label: "3:1", description: "Website Banner" },
  { name: "Pinterest", ratio: 2 / 3, label: "2:3", description: "Pinterest Pin" },
]

export function ImageResizer() {
  const [originalImage, setOriginalImage] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 })
  const [bgColor, setBgColor] = useState("#000000")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageLoad = (src: string) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      setImageSize({ width: img.width, height: img.height })
      setOriginalImage(src)
    }
    img.src = src
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader()
      reader.onload = (e) => {
        if (e.target?.result) {
          handleImageLoad(e.target.result as string)
        }
      }
      reader.readAsDataURL(file)
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        if (e.target?.result) {
          handleImageLoad(e.target.result as string)
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const resizeAndDownload = (aspectRatio: number, name: string) => {
    if (!originalImage) return

    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      const imgRatio = img.width / img.height

      let canvasWidth: number
      let canvasHeight: number
      let drawWidth: number
      let drawHeight: number
      let drawX: number
      let drawY: number

      const baseSize = Math.max(img.width, img.height)

      if (aspectRatio >= 1) {
        canvasWidth = baseSize
        canvasHeight = baseSize / aspectRatio
      } else {
        canvasHeight = baseSize
        canvasWidth = baseSize * aspectRatio
      }

      if (imgRatio > aspectRatio) {
        drawWidth = canvasWidth
        drawHeight = canvasWidth / imgRatio
        drawX = 0
        drawY = (canvasHeight - drawHeight) / 2
      } else {
        drawHeight = canvasHeight
        drawWidth = canvasHeight * imgRatio
        drawX = (canvasWidth - drawWidth) / 2
        drawY = 0
      }

      canvas.width = canvasWidth
      canvas.height = canvasHeight

      ctx.fillStyle = bgColor
      ctx.fillRect(0, 0, canvasWidth, canvasHeight)

      ctx.drawImage(img, 0, 0, img.width, img.height, drawX, drawY, drawWidth, drawHeight)

      const link = document.createElement("a")
      link.download = `resized-${name.toLowerCase().replace(" ", "-")}.png`
      link.href = canvas.toDataURL("image/png")
      link.click()
    }
    img.src = originalImage
  }

  const clearImage = () => {
    setOriginalImage(null)
    setImageSize({ width: 0, height: 0 })
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2">Image Aspect Ratio Resizer</h1>
        <p className="text-muted-foreground text-lg">
          Upload an image and resize it to common aspect ratios without losing any content
        </p>
      </div>

      {!originalImage ? (
        <div
          className={cn(
            "border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer",
            isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50",
          )}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <Upload className="w-8 h-8 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xl font-medium text-foreground">Drop your image here or click to upload</p>
              <p className="text-muted-foreground mt-1">Supports JPG, PNG, WebP and more</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Original Image Preview */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold">Original Image</h2>
                  <p className="text-sm text-muted-foreground">
                    {imageSize.width} × {imageSize.height} pixels
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="bg-color" className="text-sm whitespace-nowrap">
                      Padding Color:
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="bg-color"
                        type="color"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="w-10 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="w-24 font-mono text-sm"
                      />
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={clearImage}>
                    <X className="w-4 h-4 mr-2" />
                    Remove
                  </Button>
                </div>
              </div>
              <div className="relative rounded-lg overflow-hidden bg-muted/50 flex items-center justify-center">
                <img
                  src={originalImage || "/placeholder.svg"}
                  alt="Original"
                  className="max-h-[400px] max-w-full object-contain"
                />
              </div>
            </CardContent>
          </Card>

          {/* Aspect Ratio Grid */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">Choose Aspect Ratio & Download</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {ASPECT_RATIOS.map((ar) => (
                <Card key={ar.name} className="group hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div
                      className="relative rounded-lg overflow-hidden mb-3 flex items-center justify-center"
                      style={{
                        aspectRatio: ar.ratio,
                        backgroundColor: bgColor,
                      }}
                    >
                      <img
                        src={originalImage || "/placeholder.svg"}
                        alt={`Preview ${ar.label}`}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">{ar.label}</p>
                        <p className="text-xs text-muted-foreground">{ar.description}</p>
                      </div>
                      <Button size="sm" onClick={() => resizeAndDownload(ar.ratio, ar.name)}>
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Download All Button */}
          <div className="flex justify-center">
            <Button
              size="lg"
              onClick={() => {
                ASPECT_RATIOS.forEach((ar, index) => {
                  setTimeout(() => {
                    resizeAndDownload(ar.ratio, ar.name)
                  }, index * 300)
                })
              }}
            >
              <Download className="w-5 h-5 mr-2" />
              Download All Sizes
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
