import Equipament from '../../models/equipament.model.js'

export const readEquipment = statusFilter => Equipament
    .find(statusFilter ? { status: { $in: statusFilter } } : {})
    .sort({ title: 1 })
    .populate('laboratory', 'title area')
    .lean()
