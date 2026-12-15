import * as reportsService from '../../services/employee/reports.service.js'

const reportDefinitions = {
    faulty: {
        title: 'Equipamentos com avaria',
        description: 'Equipamentos com estado Defeituoso ou Inoperante.',
        statusFilter: ['Defeituoso', 'Inoperante']
    },
    laboratory: {
        title: 'Equipamentos por laboratório',
        description: 'Distribuição dos equipamentos pelas salas e laboratórios.'
    },
    category: {
        title: 'Equipamentos por categoria',
        description: 'Distribuição dos equipamentos pelas categorias registadas.'
    }
}

const formatDate = date => date
    ? new Intl.DateTimeFormat('pt-PT', { dateStyle: 'short' }).format(date)
    : 'Não informada'

const groupBy = (equipaments, getTitle) => {
    const groups = new Map()
    equipaments.forEach(equipament => {
        const title = getTitle(equipament)
        if (!groups.has(title)) groups.set(title, [])
        groups.get(title).push(equipament)
    })

    return [...groups]
        .sort(([titleA], [titleB]) => titleA.localeCompare(titleB, 'pt'))
        .map(([title, items]) => ({ title, items }))
}

export const readReports = async (req, res) => {
    const type = typeof req.query.type === 'string' ? req.query.type : 'faulty'
    const definition = reportDefinitions[type]
    if (!definition) {
        req.flash('error_msg', 'Tipo de relatório inválido.')
        return res.redirect('/employee/reports/read')
    }

    const equipaments = await reportsService.readEquipment(definition.statusFilter)
    const reportItems = equipaments.map(equipament => ({
        ...equipament,
        purchaseDateLabel: formatDate(equipament.dates?.purchaseDate),
        priceLabel: new Intl.NumberFormat('pt-PT').format(equipament.price || 0),
        laboratoryLabel: equipament.laboratory
            ? `${equipament.laboratory.title} — ${equipament.laboratory.area}`
            : 'Sem laboratório'
    }))

    const groups = type === 'laboratory'
        ? groupBy(reportItems, equipament => equipament.laboratoryLabel)
        : type === 'category'
            ? groupBy(reportItems, equipament => equipament.category)
            : [{ title: 'Avarias', items: reportItems }]

    res.render('employee/reports', {
        report: {
            type,
            title: definition.title,
            description: definition.description,
            count: reportItems.length,
            pdfFileName: `Relatorio-${type}-${new Intl.DateTimeFormat('pt-PT').format(new Date()).replace(/\//g, '-')}`
        },
        groups
    })
}
