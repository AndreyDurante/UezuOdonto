import { useEffect, useState } from 'react'
import { listarProcedimentos } from '../services/procedimentosApi'
import { listarDentistas } from '../services/dentistasApi'
import { Header } from '../components/layout/Header'
import { Footer } from '../components/layout/Footer'
import { HeroSection } from '../components/sections/hero/HeroSection'
import { ProceduresSection } from '../components/sections/procedures/ProceduresSection'
import { TeamSection } from '../components/sections/team/TeamSection'
import { TestimonialsSection } from '../components/sections/testimonials/TestimonialsSection'
import { ServicesSection } from '../components/sections/services/ServicesSection'
import { ContactSection } from '../components/sections/contact/ContactSection'

export function HomePage() {
  const [formMode, setFormMode] = useState('consulta')
  const [selectedServiceId, setSelectedServiceId] = useState('')
  const [submittedRequest, setSubmittedRequest] = useState(null)
  const [procedures, setProcedures] = useState([])
  const [proceduresLoading, setProceduresLoading] = useState(true)
  const [proceduresError, setProceduresError] = useState('')
  const [dentists, setDentists] = useState([])
  const [dentistsLoading, setDentistsLoading] = useState(true)
  const [dentistsError, setDentistsError] = useState('')

  useEffect(() => {
    let active = true
    listarProcedimentos()
      .then((items) => {
        if (!active) return
        setProcedures(items)
        setSelectedServiceId((current) => current || items[0]?._id || '')
        setProceduresError('')
      })
      .catch((error) => {
        if (active) setProceduresError(error.message)
      })
      .finally(() => {
        if (active) setProceduresLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    listarDentistas()
      .then((items) => {
        if (!active) return
        setDentists(items)
        setDentistsError('')
      })
      .catch((error) => {
        if (active) setDentistsError(error.message)
      })
      .finally(() => {
        if (active) setDentistsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const reloadProcedures = () => {
    setProceduresLoading(true)
    setProceduresError('')
    listarProcedimentos()
      .then((items) => {
        setProcedures(items)
        setSelectedServiceId((current) =>
          items.some((item) => item._id === current) ? current : items[0]?._id || '',
        )
      })
      .catch((error) => setProceduresError(error.message))
      .finally(() => setProceduresLoading(false))
  }

  const reloadDentists = () => {
    setDentistsLoading(true)
    setDentistsError('')
    listarDentistas()
      .then((items) => {
        setDentists(items)
        setDentistsError('')
      })
      .catch((error) => setDentistsError(error.message))
      .finally(() => setDentistsLoading(false))
  }

  const scrollToContact = () => {
    const target = document.getElementById('contato')
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleSelectService = (service) => {
    setFormMode('consulta')
    if (service?._id) {
      setSelectedServiceId(service._id)
    }
    setSubmittedRequest(null)
    scrollToContact()
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      <Header onScheduleClick={scrollToContact} />

      <main className="flex-1 flex flex-col w-full">
        <HeroSection onScheduleClick={scrollToContact} />
        <ProceduresSection onScheduleClick={scrollToContact} />
        <TeamSection
          dentists={dentists}
          loading={dentistsLoading}
          error={dentistsError}
          onRetry={reloadDentists}
        />
        <TestimonialsSection />
        <ServicesSection
          procedures={procedures}
          loading={proceduresLoading}
          error={proceduresError}
          onRetry={reloadProcedures}
          onSelectService={handleSelectService}
        />
        <ContactSection
          procedures={procedures}
          proceduresLoading={proceduresLoading}
          proceduresError={proceduresError}
          onRetryProcedures={reloadProcedures}
          dentists={dentists}
          dentistsLoading={dentistsLoading}
          dentistsError={dentistsError}
          onRetryDentists={reloadDentists}
          mode={formMode}
          onModeChange={setFormMode}
          serviceId={selectedServiceId}
          onServiceChange={setSelectedServiceId}
          submitted={submittedRequest}
          onSubmittedChange={setSubmittedRequest}
          onResetSubmitted={() => setSubmittedRequest(null)}
        />
      </main>

      <Footer />
    </div>
  )
}
