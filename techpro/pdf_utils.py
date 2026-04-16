import io
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from django.utils.formats import date_format


def generate_ticket_pdf(ticket):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=20*mm,
        leftMargin=20*mm,
        topMargin=15*mm,
        bottomMargin=15*mm,
    )

    styles = getSampleStyleSheet()
    orange = colors.HexColor('#FF6B00')
    dark = colors.HexColor('#1C1C1E')
    light_gray = colors.HexColor('#F5F5F7')

    title_style = ParagraphStyle('title', fontName='Helvetica-Bold', fontSize=22, textColor=orange, alignment=TA_CENTER, spaceAfter=4)
    subtitle_style = ParagraphStyle('subtitle', fontName='Helvetica', fontSize=10, textColor=dark, alignment=TA_CENTER, spaceAfter=2)
    section_style = ParagraphStyle('section', fontName='Helvetica-Bold', fontSize=11, textColor=orange, spaceBefore=12, spaceAfter=4)
    body_style = ParagraphStyle('body', fontName='Helvetica', fontSize=10, textColor=dark, spaceAfter=2)

    story = []

    # Header
    story.append(Paragraph("ZONETECHPRO", title_style))
    story.append(Spacer(1, 10))
    story.append(Paragraph("Expert en réparation Apple en Algérie", subtitle_style))
    story.append(Paragraph("44 Parc Benomar Local N°5 Kouba, Alger | 0560 989 890", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=2, color=orange, spaceAfter=10))

    # Ticket number
    ticket_style = ParagraphStyle('ticket', fontName='Helvetica-Bold', fontSize=16, textColor=dark, alignment=TA_CENTER, spaceAfter=6)
    story.append(Paragraph(f"TICKET DE RÉPARATION : {ticket.ticket_number}", ticket_style))

    status_colors = {
        'RECEIVED': '#6B7280',
        'DIAGNOSING': '#3B82F6',
        'REPAIRING': '#F59E0B',
        'WAITING_PARTS': '#8B5CF6',
        'READY': '#10B981',
        'DELIVERED': '#10B981',
        'CANCELLED': '#EF4444',
    }
    status_label = ticket.status_display
    date_str = date_format(ticket.created_at, 'd/m/Y H:i')
    story.append(Paragraph(f"Statut : <b>{status_label}</b>  |  Priorité : <b>{ticket.get_priority_display()}</b>  |  Date : {date_str}", body_style))
    story.append(Spacer(1, 8))

    # Client info
    story.append(Paragraph("INFORMATIONS CLIENT", section_style))
    client_data = [
        ["Nom", ticket.customer.name],
        ["Téléphone", ticket.customer.phone],
        ["Email", ticket.customer.email or "—"],
    ]
    t = Table(client_data, colWidths=[55*mm, 115*mm])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), light_gray),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E5E7EB')),
        ('ROWBACKGROUNDS', (0, 0), (-1, -1), [colors.white, light_gray]),
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(t)

    # Device info
    story.append(Paragraph("APPAREIL", section_style))
    device_data = [
        ["Type", ticket.device_type_display],
        ["Modèle", ticket.device_model],
        ["N° de série", ticket.serial_number or "—"],
        ["Type de réparation", ticket.get_repair_type_display()],
    ]
    t2 = Table(device_data, colWidths=[55*mm, 115*mm])
    t2.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), light_gray),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E5E7EB')),
        ('ROWBACKGROUNDS', (0, 0), (-1, -1), [colors.white, light_gray]),
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(t2)

    # Problem
    story.append(Paragraph("PROBLÈME DÉCRIT", section_style))
    story.append(Paragraph(ticket.problem_desc or "—", body_style))

    if ticket.diagnosis:
        story.append(Paragraph("DIAGNOSTIC", section_style))
        story.append(Paragraph(ticket.diagnosis, body_style))

    # Cost
    story.append(Paragraph("TARIFICATION", section_style))
    cost_data = [
        ["Devis estimatif", f"{ticket.cost_estimate:,.0f} DA" if ticket.cost_estimate else "—"],
        ["Coût final", f"{ticket.final_cost:,.0f} DA" if ticket.final_cost else "—"],
    ]
    t3 = Table(cost_data, colWidths=[55*mm, 115*mm])
    t3.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), light_gray),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E5E7EB')),
        ('ROWBACKGROUNDS', (0, 0), (-1, -1), [colors.white, light_gray]),
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(t3)

    # Footer
    story.append(Spacer(1, 20))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#E5E7EB')))
    footer_style = ParagraphStyle('footer', fontName='Helvetica', fontSize=8, textColor=colors.gray, alignment=TA_CENTER, spaceBefore=6)
    story.append(Paragraph("Merci de votre confiance — Zonetechpro © 2026 | www.zonetechpro.com", footer_style))

    doc.build(story)
    buffer.seek(0)
    return buffer
