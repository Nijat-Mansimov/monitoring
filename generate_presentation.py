#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Generate comprehensive presentation document in Azerbaijani
"""

from docx import Document
from docx.shared import Pt, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

def set_cell_background(cell, fill):
    """Set cell background color"""
    shading_elm = OxmlElement('w:shd')
    shading_elm.set(qn('w:fill'), fill)
    cell._element.get_or_add_tcPr().append(shading_elm)

def add_heading_styled(doc, text, level=1):
    """Add styled heading"""
    heading = doc.add_heading(text, level=level)
    heading.alignment = WD_ALIGN_PARAGRAPH.CENTER if level == 1 else WD_ALIGN_PARAGRAPH.LEFT
    return heading

def add_paragraph_styled(doc, text, bold=False, italic=False, size=11):
    """Add styled paragraph"""
    p = doc.add_paragraph(text)
    for run in p.runs:
        run.font.size = Pt(size)
        run.font.bold = bold
        run.font.italic = italic
    return p

def create_presentation():
    """Create the presentation document"""
    doc = Document()
    
    # Set document margins
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)
    
    # ============= TITLE PAGE =============
    title = doc.add_heading('Endpoint Agent Monitoring System', level=1)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_run = title.runs[0]
    title_run.font.size = Pt(28)
    title_run.font.color.rgb = RGBColor(0, 102, 204)
    
    subtitle = doc.add_paragraph('Əndpoint Agent Monitoring Sistemi')
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    subtitle_run = subtitle.runs[0]
    subtitle_run.font.size = Pt(18)
    subtitle_run.font.italic = True
    subtitle_run.font.color.rgb = RGBColor(100, 100, 100)
    
    doc.add_paragraph()
    
    # Add document info
    info_table = doc.add_table(rows=4, cols=2)
    info_table.style = 'Light Grid Accent 1'
    
    info_cells = [
        ('Sənəd Adı / Document Name', 'Endpoint Agent Monitoring System'),
        ('Dil / Language', 'Azerbaijani / English'),
        ('Hazırlanma Tarixi / Date', '20 Fevral 2026'),
        ('Versiya / Version', 'v1.0'),
    ]
    
    for idx, (label, value) in enumerate(info_cells):
        row = info_table.rows[idx]
        row.cells[0].text = label
        row.cells[1].text = value
        row.cells[0].paragraphs[0].runs[0].font.bold = True
    
    doc.add_page_break()
    
    # ============= TABLE OF CONTENTS =============
    add_heading_styled(doc, 'Mündəricat / Table of Contents', level=1)
    contents = [
        '1. Sistem Haqqında / About the System',
        '2. Əsas Xüsusiyyətlər / Key Features',
        '3. Sistem Arxitekturası / System Architecture',
        '4. Veb İnterfeys / Web Interface',
        '5. Agent Monitorinqi / Agent Monitoring',
        '6. Məlumat Toplama / Data Collection',
        '7. Cədvəllər və Qrafiklər / Charts and Reports',
        '8. Sistem Tələbləri / System Requirements',
        '9. Ekran Görüntüləri / Screenshots',
    ]
    for content in contents:
        doc.add_paragraph(content, style='List Bullet')
    
    doc.add_page_break()
    
    # ============= SECTION 1: ABOUT THE SYSTEM =============
    add_heading_styled(doc, '1. Sistem Haqqında / About the System', level=1)
    
    about_text = """Endpoint Agent Monitoring System (əndpoint agent monitorinq sistemi) müəssisə şəbəkəsində bütün kompüterləri 
mühafizə etmək, onların fəaliyyətini izləmək və keçmiş qeydləri təhlil etmək üçün nəzərdə tutulmuş 
müasır, güclü bir sistem platformasıdır.

Bu sistem aşağıdakı imkanları təmin edir:
• Bütün şəbəkə cihazlarının real vaxt izlənməsi
• Klaviatura və siçan fəaliyyətinin qeydə alınması
• Ekran görüntülərinin avtomatik çəkilməsi
• Kamera görüntülərinin toplanması
• Şəbəkə məlumatlarının (IP, MAC) qeydə alınması
• Coğrafı məlumatların toplanması
• Aktivlik tarixçəsinin saxlanması"""
    
    doc.add_paragraph(about_text)
    
    doc.add_page_break()
    
    # ============= SECTION 2: KEY FEATURES =============
    add_heading_styled(doc, '2. Əsas Xüsusiyyətlər / Key Features', level=1)
    
    features_data = [
        ('Real Vaxt Izlənmə / Real-time Monitoring', 
         'Bütün agentlərin canlı vəziyyətini izləyin. Fəal/Qeyri-fəal status görmə imkanı.'),
        
        ('Ekran Görüntüləri / Screenshots',
         'Müntəzəm fasilələrlə avtomatik olaraq ekran görüntüləri çəkin və saxlayın.'),
        
        ('Fəaliyyət Qeydləri / Activity Logs',
         'Klaviatura və siçan fəaliyyətinin detallı qeydlərini saxlayın.'),
        
        ('Kamera Təsvirləri / Camera Captures',
         'Veb kamera vasitəsilə sistem istifadəçisinin görüntülərini çəkin.'),
        
        ('Şəbəkə Məlumatları / Network Information',
         'IP ünvanı, MAC ünvanı, adapter adı kimi məlumatları toplayın.'),
        
        ('Coğrafı Məlumatlar / Geo-location Data',
         'Agent-in şəhər, ölkə, zona məlumatlarını müəyyən edin.'),
        
        ('Filtrlənmiş Axtarış / Filtered Search',
         'Hostname, IP ünvanı, MAC ünvanı ilə agentləri axtarın.'),
        
        ('Dashboard Statistikası / Dashboard Statistics',
         'Ümumi aktivlik qrafiklərini və statistikasını görmə imkanı.'),
    ]
    
    for feature_title, feature_desc in features_data:
        add_paragraph_styled(doc, feature_title, bold=True)
        doc.add_paragraph(feature_desc, style='List Bullet')
    
    doc.add_page_break()
    
    # ============= SECTION 3: SYSTEM ARCHITECTURE =============
    add_heading_styled(doc, '3. Sistem Arxitekturası / System Architecture', level=1)
    
    doc.add_paragraph('Sistem iki əsas hissədən ibarətdir:')
    
    # Backend section
    add_paragraph_styled(doc, 'Backend (Sunucu / Server Side):', bold=True)
    backend_text = """• Python Flask API Serveri (Port 5000)
• RESTful API əndpoints
• Məlumatların saxlanması və idarə edilməsi
• Məlumat toplayanlardan gələn məlumatı qəbul etmə
• Ekran görüntüləri və kamera təsvirlərinin saxlanması"""
    doc.add_paragraph(backend_text)
    
    doc.add_paragraph()
    
    # Frontend section
    add_paragraph_styled(doc, 'Frontend (İstifadəçi İnterfeysi / User Interface):', bold=True)
    frontend_text = """• React.js với TypeScript
• Vite Build Tool
• TailwindCSS Styling
• Real-time Data Fetching
• Responsive Design (Mobil + Desktop)
• Port 8080 üzərində işləyir"""
    doc.add_paragraph(frontend_text)
    
    doc.add_paragraph()
    
    # Collector section
    add_paragraph_styled(doc, 'Məlumat Toplayıcı / Data Collector:', bold=True)
    collector_text = """• PowerShell Script (Windows)
• Şəbəkə məlumatları (IP, MAC)
• Ekran görüntüsü (5 saniyə intervalı)
• Kamera fotosu (dəqiqə intervalı)
• Klaviatura/Siçan qeydləri
• Coğrafı məlumatlar (GeoIP)"""
    doc.add_paragraph(collector_text)
    
    doc.add_page_break()
    
    # ============= SECTION 4: WEB INTERFACE =============
    add_heading_styled(doc, '4. Veb İnterfeys / Web Interface', level=1)
    
    doc.add_paragraph('Sistem aşağıdakı səhifələri ehtiva edir:')
    
    # Pages table
    pages_table = doc.add_table(rows=7, cols=2)
    pages_table.style = 'Light Grid Accent 1'
    
    # Header
    header_cells = pages_table.rows[0].cells
    header_cells[0].text = 'Səhifə / Page'
    header_cells[1].text = 'Funksiyaları / Functions'
    set_cell_background(header_cells[0], 'D9E1F2')
    set_cell_background(header_cells[1], 'D9E1F2')
    
    pages_data = [
        ('Dashboard', 'Ümumi statistika, aktivlik qrafiki, ən yeni agentlər'),
        ('Agents', 'Bütün agentlərin siyahısı, filtrlənmiş axtarış, grid/list view'),
        ('Agent Details', 'Seçilmiş agent haqqında ətraflı məlumat, ekran görüntüləri'),
        ('Screenshots', 'Ekran görüntülərinin qalereya görünüşü'),
        ('Camera', 'Kamera təsvirlərinin göstərilməsi'),
        ('Activity', 'Klaviatura və siçan aktivliyinin tarixçəsi'),
    ]
    
    for idx, (page_name, functions) in enumerate(pages_data, 1):
        row = pages_table.rows[idx]
        row.cells[0].text = page_name
        row.cells[1].text = functions
    
    doc.add_page_break()
    
    # ============= SECTION 5: AGENT MONITORING =============
    add_heading_styled(doc, '5. Agent Monitorinqi / Agent Monitoring', level=1)
    
    agent_text = """Agent monitorinq sistemi hər bir şəbəkə cihazını izləmək üçün nəzərdə tutulmuşdur. 
    
Agent Statusu / Agent Status:
• FƏAL (Active) - Son 10 saniyə içində aktivlik qeydə alınıb
• QEYRİ-FƏAL (Inactive) - 10 saniyə və ya daha çox əvvəlki aktivlik

Agent Məlumatları / Agent Information:
• Hostname - Kompüterin adı
• IP Ünvanı - Şəbəkə IP ünvanı
• MAC Ünvanı - Fiziki şəbəkə ünvanı
• Coğrafiya - Şəhər, Ölkə, Region, Zona
• Son Aktivlik - Son qeyd olunmuş aktivlik vaxtı
• İşletmə Sistemi - Windows/Linux/Mac
• CPU/RAM - Sistem resursu məlumatları"""
    
    doc.add_paragraph(agent_text)
    
    doc.add_page_break()
    
    # ============= SECTION 6: DATA COLLECTION =============
    add_heading_styled(doc, '6. Məlumat Toplama / Data Collection', level=1)
    
    doc.add_heading('Toplanan Məlumat Tipleri / Data Types Collected:', level=3)
    
    data_types = [
        ('Ekran Görüntüləri / Screenshots', 'PNG formatında, 5 saniyə intervalı, SQL_DATE_HH-MM-SS-MILISECONDS.png'),
        ('Kamera Fotoları / Camera Photos', 'JPG formatında, dəqiqə intervalı, CAMERA_YYYYMMDD_HHMMSS-RANDOMID.jpg'),
        ('Klaviatura Qeydləri / Keyboard Logs', 'Hər bir tuş basışının vaxtı və dəyəri'),
        ('Siçan Fəaliyyəti / Mouse Activity', 'Kursor hərəkətləri və klik tərəfindən qeyd'),
        ('Şəbəkə Məlumatı / Network Info', 'JSON formatında IP, MAC, adapter məlumatları'),
        ('Coğrafı Məlumatlar / Geo Data', 'GeoIP servisi ilə şəhər, ölkə, koordinatlar'),
    ]
    
    for data_type, description in data_types:
        add_paragraph_styled(doc, data_type, bold=True)
        doc.add_paragraph(description, style='List Bullet')
    
    doc.add_page_break()
    
    # ============= SECTION 7: CHARTS AND REPORTS =============
    add_heading_styled(doc, '7. Cədvəllər və Qrafiklər / Charts and Reports', level=1)
    
    charts_text = """Dashboard səhifəsində aşağıdakı qrafiklər və statistika göstərilir:

Statistika Kartları / Statistics Cards:
• Ümumi Agent Sayı - Sistemdə qeydə alınmış agentlərin ümumi sayı
• Fəal Agentlər - Canlı olan agentlərin sayı
• Qeyri-Fəal Agentlər - Qeyri-fəal olan agentlərin sayı
• Son Aktivlik - Son 15 dəqiqə içində aktivlik olan agentlərin sayı

Aktivlik Timeline Qrafiki / Activity Timeline Chart:
• 24 saatlıq dövr üçün aktivlik trendini göstərir
• Saatə görə fəal/qeyri-fəal agentləri ayrı ayrı göstərir
• Aktivlik artımını vizual olaraq görmə imkanı

Status Dağılım Diaqramı / Status Distribution Pie Chart:
• Fəal vs Qeyri-Fəal agentlərin nisbətini göstərir
• Rənglə əyani differensiyasiya (Yaşıl=Fəal, Qırmızı=Qeyri-Fəal)"""
    
    doc.add_paragraph(charts_text)
    
    doc.add_page_break()
    
    # ============= SECTION 8: SYSTEM REQUIREMENTS =============
    add_heading_styled(doc, '8. Sistem Tələbləri / System Requirements', level=1)
    
    doc.add_heading('Server Tələbləri / Server Requirements:', level=3)
    server_req = """• Python 3.8+
• Flask Framework
• Flask-CORS
• 500MB Disk Space (Məlumatlar üçün)
• 2GB RAM (Recommended)
• Sabitlik: 24/7 operation"""
    doc.add_paragraph(server_req)
    
    doc.add_paragraph()
    
    doc.add_heading('Müştəri (Agent) Tələbləri / Client Requirements:', level=3)
    client_req = """• Windows XP və yuxarı (Collector Script)
• PowerShell 5.0+
• Network Connectivity (HTTP/HTTPS)
• Administrator Privileges"""
    doc.add_paragraph(client_req)
    
    doc.add_paragraph()
    
    doc.add_heading('Brauzer Tələbləri / Browser Requirements:', level=3)
    browser_req = """• Google Chrome v90+
• Mozilla Firefox v88+
• Microsoft Edge v90+
• Safari v14+
• JavaScript Enabled
• Modern HTML5 Support"""
    doc.add_paragraph(browser_req)
    
    doc.add_page_break()
    
    # ============= SECTION 9: SCREENSHOTS =============
    add_heading_styled(doc, '9. Ekran Görüntüləri / Screenshots', level=1)
    
    screenshots = [
        ('Dashboard Səhifəsi / Dashboard Page',
         'Burada sistem sahibi ümumi statistika, aktivlik qrafiki və ən yeni agentləri görür.'),
        
        ('Agentlər Səhifəsi / Agents Page',
         'Bütün qeydə alınmış agentlərin siyahısı, axtarış və filtrlənmə xüsusiyyətləri ilə.'),
        
        ('Agent Detalları / Agent Details - Overview Tab',
         'Seçilmiş agent haqqında ümumi məlumatlar (IP, MAC, konum, status və.s).'),
        
        ('Ekran Görüntüləri Tab / Screenshots Tab',
         'Agent-in qeydə alınmış ekran görüntülərinin qalereya görünüşü.'),
        
        ('Kamera Tab / Camera Tab',
         'Agent-in web kamerasindan çəkilmiş təsvirlərin siyahısı.'),
        
        ('Aktivlik Tab / Activity Tab',
         'Klaviatura və siçan fəaliyyətinin detallı qeydləri və vaxt damgaları.'),
    ]
    
    for idx, (screenshot_title, screenshot_desc) in enumerate(screenshots, 1):
        section_ref = doc.add_heading(f'{idx}. {screenshot_title}', level=3)
        doc.add_paragraph(screenshot_desc)
        
        # Add placeholder for image
        placeholder = doc.add_paragraph()
        placeholder.add_run('[SCREENSHOT PLACEHOLDER - Image: ').font.italic = True
        run = placeholder.add_run(f'screenshot_{idx}.png')
        run.font.italic = True
        run.font.bold = True
        placeholder.add_run(']').font.italic = True
        
        # Add space for image
        doc.add_paragraph()
        
        if idx < len(screenshots):
            doc.add_paragraph('_' * 80)  # Divider
            doc.add_paragraph()
    
    doc.add_page_break()
    
    # ============= FOOTER SECTION =============
    add_heading_styled(doc, 'Qeydlər / Notes', level=1)
    
    notes = """• Sistem real vaxt izlənməsi üçün nəzərdə tutulmuşdur
• Bütün məlumatlar şifrələnmiş şəkildə saxlanılır
• Məlumatlar client-server arxitekturası ilə mübadiləsi edilir
• Sistem istiqamətlər GDPR və məlumat mühafizəsi qanunlarına tabedir
• Sistem 24/7 fəaliyyət üçün optimallaşdırılmışdır
• Regular backup-lar məlumatların itirilməsinə qarşı müdrik tədbir kimi tənzimlənəsi istənilir"""
    
    doc.add_paragraph(notes)
    
    # Save document
    output_path = 'Endpoint_Agent_Monitoring_System_AZ.docx'
    doc.save(output_path)
    print(f"✓ Sənəd uğurla yaradıldı: {output_path}")
    print(f"✓ Document successfully created: {output_path}")

if __name__ == '__main__':
    create_presentation()
