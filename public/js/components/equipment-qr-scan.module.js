document.addEventListener('DOMContentLoaded', () => {
  const modal = document.querySelector('#equipment-qr-scanner-modal')
  if (!modal) return

  const trigger = document.querySelector('[data-target="equipment-qr-scanner-modal"]')
  const message = document.querySelector('#equipment-qr-scanner-message')
  let scanner = null
  let scannerStarting = false
  let modalOpen = false
  let navigating = false

  const showMessage = (text, kind) => {
    message.textContent = text
    message.className = `notification is-${kind} is-light`
  }

  const stopScanner = async () => {
    const activeScanner = scanner
    if (!activeScanner) return

    try {
      if (activeScanner.isScanning) await activeScanner.stop()
      await activeScanner.clear()
    } finally {
      if (scanner === activeScanner) scanner = null
    }
  }

  const getEquipmentId = value => {
    const legacyMatch = value.trim().match(/^ILABGEST:EQUIPMENT:([a-f\d]{24})$/i)
    if (legacyMatch) return legacyMatch[1].toLowerCase()

    try {
      const url = new URL(value.trim())
      if (!['http:', 'https:'].includes(url.protocol)) return null
      const match = url.pathname.match(/^\/employee\/equipament\/qr\/([a-f\d]{24})\/details$/i)
      return match ? match[1].toLowerCase() : null
    } catch {
      return null
    }
  }

  const startScanner = async () => {
    if (scannerStarting || (scanner && scanner.isScanning)) return
    if (!window.Html5Qrcode || !window.Html5QrcodeSupportedFormats) {
      showMessage('O leitor QR não foi carregado. Atualize a página e tente novamente.', 'danger')
      console.error('Html5Qrcode library is unavailable.')
      return
    }

    scannerStarting = true
    scanner = new window.Html5Qrcode('equipment-qr-scanner-reader', {
      formatsToSupport: [window.Html5QrcodeSupportedFormats.QR_CODE]
    })

    try {
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async decodedText => {
          if (navigating) return
          const equipmentId = getEquipmentId(decodedText)
          if (!equipmentId) {
            showMessage('Este QR Code não identifica um equipamento do iLabGest.', 'warning')
            return
          }

          navigating = true
          showMessage('Equipamento identificado. A abrir os dados...', 'success')
          await stopScanner()
          window.location.assign(`/employee/equipament/qr/${equipmentId}/details`)
        },
        () => {}
      )

      if (!modalOpen) await stopScanner()
    } catch (error) {
      showMessage('Não foi possível iniciar a câmara. Verifique a permissão do navegador.', 'danger')
      console.error('Unable to start the equipment QR scanner:', error)
      if (scanner && !scanner.isScanning) {
        try {
          await stopScanner()
        } catch (stopError) {
          console.error('Unable to reset the equipment QR scanner:', stopError)
        }
      }
    } finally {
      scannerStarting = false
    }
  }

  trigger.addEventListener('click', () => {
    modalOpen = true
    navigating = false
    showMessage('A iniciar a câmara...', 'info')
    startScanner()
  })

  const closeScanner = () => {
    modalOpen = false
    if (!scannerStarting) {
      stopScanner().catch(error => {
        showMessage('Não foi possível desligar a câmara corretamente.', 'danger')
        console.error('Unable to stop the equipment QR scanner:', error)
      })
    }
  }

  modal.querySelectorAll('.modal-background, .modal-card-head .delete, .modal-card-foot .button')
    .forEach(closeButton => closeButton.addEventListener('click', closeScanner))

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modalOpen) closeScanner()
  })
})
