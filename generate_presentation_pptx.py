#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Generate comprehensive PowerPoint presentation in Azerbaijani
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor

def add_title_slide(prs, title, subtitle):
    """Add a title slide"""
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # Blank layout
    
    # Add background
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = RGBColor(25, 45, 85)  # Dark blue
    
    # Add title
    title_box = slide.shapes.add_textbox(Inches(0.5), Inches(2), Inches(9), Inches(1.5))
    title_frame = title_box.text_frame
    title_frame.text = title
    title_frame.paragraphs[0].font.size = Pt(54)
    title_frame.paragraphs[0].font.bold = True
    title_frame.paragraphs[0].font.color.rgb = RGBColor(0, 150, 255)
    title_frame.paragraphs[0].alignment = PP_ALIGN.CENTER
    
    # Add subtitle
    subtitle_box = slide.shapes.add_textbox(Inches(0.5), Inches(3.8), Inches(9), Inches(1))
    subtitle_frame = subtitle_box.text_frame
    subtitle_frame.text = subtitle
    subtitle_frame.paragraphs[0].font.size = Pt(32)
    subtitle_frame.paragraphs[0].font.italic = True
    subtitle_frame.paragraphs[0].font.color.rgb = RGBColor(150, 150, 150)
    subtitle_frame.paragraphs[0].alignment = PP_ALIGN.CENTER
    
    return slide

def add_content_slide(prs, title, content_items):
    """Add a content slide with bullet points"""
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # Blank layout
    
    # Add background
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = RGBColor(240, 242, 245)
    
    # Add title
    title_box = slide.shapes.add_textbox(Inches(0.5), Inches(0.4), Inches(9), Inches(0.8))
    title_frame = title_box.text_frame
    title_frame.text = title
    title_frame.paragraphs[0].font.size = Pt(40)
    title_frame.paragraphs[0].font.bold = True
    title_frame.paragraphs[0].font.color.rgb = RGBColor(0, 102, 204)
    
    # Add content
    content_box = slide.shapes.add_textbox(Inches(0.75), Inches(1.5), Inches(8.5), Inches(4.5))
    text_frame = content_box.text_frame
    text_frame.word_wrap = True
    
    for idx, item in enumerate(content_items):
        if idx > 0:
            text_frame.add_paragraph()
        p = text_frame.paragraphs[idx]
        p.text = item
        p.font.size = Pt(16)
        p.font.color.rgb = RGBColor(50, 50, 50)
        p.level = 0
        p.space_before = Pt(6)
        p.space_after = Pt(6)
    
    return slide

def add_image_placeholder_slide(prs, title, description):
    """Add a slide with image placeholder"""
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Add background
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = RGBColor(240, 242, 245)
    
    # Add title
    title_box = slide.shapes.add_textbox(Inches(0.5), Inches(0.4), Inches(9), Inches(0.8))
    title_frame = title_box.text_frame
    title_frame.text = title
    title_frame.paragraphs[0].font.size = Pt(40)
    title_frame.paragraphs[0].font.bold = True
    title_frame.paragraphs[0].font.color.rgb = RGBColor(0, 102, 204)
    
    # Add description
    desc_box = slide.shapes.add_textbox(Inches(0.75), Inches(1.5), Inches(8.5), Inches(1))
    desc_frame = desc_box.text_frame
    desc_frame.text = description
    desc_frame.paragraphs[0].font.size = Pt(14)
    desc_frame.paragraphs[0].font.italic = True
    desc_frame.paragraphs[0].font.color.rgb = RGBColor(100, 100, 100)
    
    # Add image placeholder rectangle
    left = Inches(1.5)
    top = Inches(2.8)
    width = Inches(7)
    height = Inches(3.5)
    
    shape = slide.shapes.add_shape(1, left, top, width, height)  # 1 = rectangle
    shape.fill.solid()
    shape.fill.fore_color.rgb = RGBColor(200, 200, 200)
    shape.line.color.rgb = RGBColor(100, 100, 100)
    shape.line.width = Pt(2)
    
    # Add placeholder text
    text_frame = shape.text_frame
    text_frame.text = "📷 Ekran Görüntüsü / Screenshot\n[Add Image Here]"
    text_frame.paragraphs[0].font.size = Pt(24)
    text_frame.paragraphs[0].font.bold = True
    text_frame.paragraphs[0].font.color.rgb = RGBColor(100, 100, 100)
    text_frame.paragraphs[0].alignment = PP_ALIGN.CENTER
    
    return slide

def create_presentation():
    """Create the PowerPoint presentation"""
    prs = Presentation()
    prs.slide_width = Inches(10)
    prs.slide_height = Inches(7.5)
    
    # Slide 1: Title Slide
    add_title_slide(prs, "Endpoint Agent Monitoring System", "Əndpoint Agent Monitoring Sistemi")
    
    # Slide 2: About the System
    add_content_slide(prs, "Sistem Haqqında / About the System", [
        "• Müəssisə şəbəkəsində bütün kompüterləri mühafizə etmək",
        "• Fəaliyyətini izləmək və keçmiş qeydləri təhlil etmək",
        "• Real vaxt izlənməsi (Real-time monitoring)",
        "• Klaviatura və siçan fəaliyyətinin qeydə alınması",
        "• Ekran görüntülərinin avtomatik çəkilməsi",
        "• Kamera görüntülərinin toplanması",
        "• Şəbəkə məlumatlarının (IP, MAC) qeydə alınması",
        "• Coğrafı məlumatların toplanması",
    ])
    
    # Slide 3: Key Features Part 1
    add_content_slide(prs, "Əsas Xüsusiyyətlər / Key Features (1/2)", [
        "🔍 Real Vaxt Izlənmə - Bütün agentlərin canlı vəziyyətini izləyin",
        "📸 Ekran Görüntüləri - Müntəzəm fasilələrlə avtomatik olaraq çəkin",
        "⌨️ Fəaliyyət Qeydləri - Klaviatura və siçan fəaliyyətinin detallı qeydləri",
        "📷 Kamera Təsvirləri - Veb kamera vasitəsilə sistem istifadəçisinin görüntüləri",
        "🌐 Şəbəkə Məlumatları - IP, MAC, adapter adı kimi məlumatları toplayın",
    ])
    
    # Slide 4: Key Features Part 2
    add_content_slide(prs, "Əsas Xüsusiyyətlər / Key Features (2/2)", [
        "📍 Coğrafı Məlumatlar - Şəhər, ölkə, zona məlumatlarını müəyyən edin",
        "🔎 Filtrlənmiş Axtarış - Hostname, IP, MAC ilə agentləri axtarın",
        "📊 Dashboard Statistikası - Ümumi aktivlik qrafiklərini görün",
        "⏰ Aktivlik Timeline - 24 saatlıq dövr üçün aktivlik trendini göstərin",
        "🟢 Status Göstəricisi - Fəal/Qeyri-fəal status görmə imkanı",
    ])
    
    # Slide 5: Architecture Overview
    add_content_slide(prs, "Sistem Arxitekturası / System Architecture", [
        "Backend (Flask API Server - Port 5000):",
        "  • Python Flask API Serveri",
        "  • RESTful API əndpoints",
        "  • Məlumatların saxlanması və idarə edilməsi",
        "Frontend (React.JS - Port 8080):",
        "  • React.js with TypeScript",
        "  • Vite Build Tool",
        "  • TailwindCSS Styling",
        "  • Responsive Design",
    ])
    
    # Slide 6: Data Collection
    add_content_slide(prs, "Məlumat Toplayıcı / Data Collector", [
        "• PowerShell Script (Windows)",
        "• Şəbəkə məlumatları (IP, MAC, Adapter)",
        "• Ekran görüntüsü (5 saniyə intervalı)",
        "• Kamera fotosu (dəqiqə intervalı)",
        "• Klaviatura/Siçan qeydləri (real-time)",
        "• Coğrafı məlumatlar (GeoIP servisi)",
        "• Host məlumatları (JSON formatında)",
        "• Avtomatik olaraq Backend serverə göndərilir",
    ])
    
    # Slide 7: Web Pages Overview
    add_content_slide(prs, "Veb Səhifələri / Web Pages", [
        "Dashboard - Ümumi statistika və aktivlik qrafiki",
        "Agents - Bütün agentlərin siyahısı, filtrlənmiş axtarış",
        "Agent Details - Seçilmiş agent haqqında ətraflı məlumat",
        "Screenshots - Ekran görüntülərinin qalereya görünüşü",
        "Camera - Kamera təsvirlərinin göstərilməsi",
        "Activity - Klaviatura və siçan aktivliyinin tarixçəsi",
        "Settings - Sistem parametrləri (gələcək)",
    ])
    
    # Slide 8: Dashboard Features
    add_content_slide(prs, "Dashboard Xüsusiyyətləri / Dashboard Features", [
        "📈 Statistika Kartları:",
        "  • Ümumi Agent Sayı • Fəal Agentlər",
        "  • Qeyri-Fəal Agentlər • Son Aktivlik",
        "📊 Aktivlik Timeline - 24 saatlıq trendi göstərin",
        "🥧 Status Dağılım Diaqramı - Fəal vs Qeyri-Fəal",
        "⭐ Ən Yeni Agentlər - Son qeyd olunmuş 4 agent",
    ])
    
    # Slide 9: Agent Monitoring
    add_content_slide(prs, "Agent Monitorinqi / Agent Monitoring", [
        "Agent Statusu:",
        "  🟢 FƏAL (Active) - Son 10 saniyə içində aktivlik",
        "  🔴 QEYRİ-FƏAL (Inactive) - 10+ saniyə daha çox",
        "Agent Məlumatları:",
        "  • Hostname • IP Ünvanı • MAC Ünvanı",
        "  • Coğrafiya (Şəhər, Ölkə, Region, Zona)",
        "  • Son Aktivlik Vaxtı • İşletmə Sistemi",
    ])
    
    # Slide 10: Data Collection Types
    add_content_slide(prs, "Toplanan Məlumat Tipleri / Data Types", [
        "📸 Ekran Görüntüləri",
        "  Format: PNG, İnterval: 5 saniyə",
        "📷 Kamera Fotoları",
        "  Format: JPG, İnterval: 1 dəqiqə",
        "⌨️ Klaviatura Qeydləri - Hər tuş basışının vaxtı",
        "🖱️ Siçan Fəaliyyəti - Kursor hərəkətləri və klik",
        "🌐 Şəbəkə Məlumatı - IP, MAC, Adapter (JSON)",
        "📍 Coğrafı Məlumatlar - GeoIP ilə şəhər, ölkə",
    ])
    
    # Slide 11: System Requirements
    add_content_slide(prs, "Sistem Tələbləri / System Requirements", [
        "Server Tələbləri:",
        "  • Python 3.8+ • Flask Framework",
        "  • 500MB+ Disk Space • 2GB RAM (Recommended)",
        "Client Tələbləri:",
        "  • Windows XP+ • PowerShell 5.0+",
        "  • Network Connectivity • Administrator Privileges",
        "Brauzer Tələbləri:",
        "  • Chrome v90+ • Firefox v88+ • Edge v90+",
    ])
    
    # Slide 12-17: Screenshot Placeholders
    screenshot_slides = [
        ("Dashboard Səhifəsi / Dashboard Page", 
         "Ümumi statistika, aktivlik qrafiki və ən yeni agentləri göstərir"),
        ("Agentlər Səhifəsi / Agents Page",
         "Bütün qeydə alınmış agentlərin siyahısı, axtarış və filtrlənmə"),
        ("Agent Detalları / Agent Details - Overview",
         "Seçilmiş agent haqqında ümumi məlumatlar (IP, MAC, konum, status)"),
        ("Ekran Görüntüləri / Screenshots Tab",
         "Agent-in qeydə alınmış ekran görüntülərinin qalereya görünüşü"),
        ("Kamera Tab / Camera Tab",
         "Agent-in web kamerasindan çəkilmiş təsvirlərin siyahısı"),
        ("Aktivlik Tab / Activity Tab",
         "Klaviatura və siçan fəaliyyətinin detallı qeydləri ve vaxt damgaları"),
    ]
    
    for title, desc in screenshot_slides:
        add_image_placeholder_slide(prs, title, desc)
    
    # Slide 18: Architecture Diagram Area
    add_image_placeholder_slide(prs, "Sistem Arxitektur Diaqramı / Archi Diagram",
                                "Backend, Frontend və Data Collector arasında məlumat axını")
    
    # Slide 19: Summary
    add_content_slide(prs, "Xülasə / Summary", [
        "✅ Komprehensiv Endpoint Monitoring Sistemi",
        "✅ Real-time Data Collection və Analysis",
        "✅ User-Friendly Web Interface",
        "✅ Scalable Architecture",
        "✅ Detalılı Aktivlik Tarixçəsi",
        "✅ Coğrafı Analytics",
        "✅ Modern UI/UX Design",
        "✅ 24/7 Monitoring Capability",
    ])
    
    # Slide 20: Thank You / Qeydlər
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = RGBColor(25, 45, 85)
    
    thank_you_box = slide.shapes.add_textbox(Inches(0.5), Inches(2.5), Inches(9), Inches(1.5))
    thank_you_frame = thank_you_box.text_frame
    thank_you_frame.text = "Sağ olun / Thank You"
    thank_you_frame.paragraphs[0].font.size = Pt(54)
    thank_you_frame.paragraphs[0].font.bold = True
    thank_you_frame.paragraphs[0].font.color.rgb = RGBColor(0, 150, 255)
    thank_you_frame.paragraphs[0].alignment = PP_ALIGN.CENTER
    
    notes_box = slide.shapes.add_textbox(Inches(0.5), Inches(4.5), Inches(9), Inches(2))
    notes_frame = notes_box.text_frame
    notes_frame.text = "Endpoint Agent Monitoring System v1.0\nFebruary 20, 2026"
    notes_frame.paragraphs[0].font.size = Pt(20)
    notes_frame.paragraphs[0].font.color.rgb = RGBColor(150, 150, 150)
    notes_frame.paragraphs[0].alignment = PP_ALIGN.CENTER
    
    # Save presentation
    output_path = 'Endpoint_Agent_Monitoring_System_AZ.pptx'
    prs.save(output_path)
    print(f"✓ PowerPoint sənəd uğurla yaradıldı: {output_path}")
    print(f"✓ PowerPoint presentation successfully created: {output_path}")

if __name__ == '__main__':
    create_presentation()
