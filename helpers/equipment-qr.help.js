const equipmentQrPrefix = 'ILABGEST:EQUIPMENT:'
const equipmentDetailsPath = /^\/employee\/equipament\/qr\/([a-f\d]{24})\/details$/i

export const equipmentQrPayload = (id, origin) =>
    new URL(`/employee/equipament/qr/${id}/details`, origin).toString()

export const parseEquipmentQrPayload = value => {
    if (typeof value !== 'string') return null

    const payload = value.trim()
    const legacyMatch = payload.match(/^ILABGEST:EQUIPMENT:([a-f\d]{24})$/i)
    if (legacyMatch) return legacyMatch[1].toLowerCase()

    try {
        const url = new URL(payload)
        if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
        const match = url.pathname.match(equipmentDetailsPath)
        return match ? match[1].toLowerCase() : null
    } catch {
        return null
    }
}
