import { useState } from 'react'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/AppContext'

const Contact = () => {
    const { axios } = useAppContext()
    const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleChange = (event) => {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setIsSubmitting(true)
        try {
            const { data } = await axios.post('/api/contact/message', form)
            if (data.success) {
                toast.success(data.message)
                setForm({ name: '', email: '', subject: '', message: '' })
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <main className="mx-auto max-w-6xl py-12 md:py-16">
            <header className="mb-9 text-center">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">We’re here to help</p>
                <h1 className="text-3xl font-semibold text-gray-800 md:text-4xl">Get in touch</h1>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-500 md:text-base">
                    Questions about an order or a product? Send our team a message and we’ll be glad to help.
                </p>
            </header>

            <div className="grid overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:grid-cols-[1.15fr_0.85fr]">
                <section className="p-5 sm:p-8 md:p-10">
                    <h2 className="text-xl font-medium text-gray-800">Send us a message</h2>
                    <p className="mt-1 text-sm text-gray-500">Fill in the details below and tell us how we can help.</p>

                    <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Full name
                                <input
                                    className="mt-2 w-full rounded-md border border-gray-300 px-3.5 py-3 font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    type="text"
                                    name="name"
                                    placeholder="Your name"
                                    value={form.name}
                                    onChange={handleChange}
                                    autoComplete="name"
                                    required
                                />
                            </label>
                            <label className="block text-sm font-medium text-gray-700">
                                Email address
                                <input
                                    className="mt-2 w-full rounded-md border border-gray-300 px-3.5 py-3 font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    value={form.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                    required
                                />
                            </label>
                        </div>

                        <label className="block text-sm font-medium text-gray-700">
                            What can we help with?
                            <select
                                className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3.5 py-3 font-normal text-gray-600 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                                name="subject"
                                value={form.subject}
                                onChange={handleChange}
                                required
                            >
                                <option value="" disabled>Select a topic</option>
                                <option value="Order support">Order support</option>
                                <option value="Product question">Product question</option>
                                <option value="Delivery feedback">Delivery feedback</option>
                                <option value="Other">Something else</option>
                            </select>
                        </label>

                        <label className="block text-sm font-medium text-gray-700">
                            Your message
                            <textarea
                                className="mt-2 min-h-36 w-full resize-y rounded-md border border-gray-300 px-3.5 py-3 font-normal outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/15"
                                name="message"
                                placeholder="Tell us a little more about what you need..."
                                value={form.message}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <button
                            className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3.5 font-medium text-white transition hover:bg-primary-dull focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
                            type="submit"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Sending...' : 'Send message'} <span aria-hidden="true">→</span>
                        </button>
                    </form>
                </section>

                <aside className="flex flex-col justify-between bg-primary/10 p-6 sm:p-8 md:p-10">
                    <div>
                        <div className="mb-8 inline-flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl text-primary shadow-sm" aria-hidden="true">
                            @
                        </div>
                        <h2 className="text-2xl font-semibold text-gray-800">A little help goes a long way.</h2>
                        <p className="mt-3 text-sm leading-6 text-gray-600">
                            Our customer care team can help with orders, delivery questions, and the fresh finds in your cart.
                        </p>
                    </div>

                    <div className="mt-10 space-y-6">
                        <div className="flex gap-4 border-t border-primary/15 pt-5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white font-semibold text-primary" aria-hidden="true">01</span>
                            <div>
                                <h3 className="font-medium text-gray-800">Order questions</h3>
                                <p className="mt-1 text-sm leading-5 text-gray-600">Include your order details so we can point you in the right direction.</p>
                            </div>
                        </div>
                        <div className="flex gap-4 border-t border-primary/15 pt-5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white font-semibold text-primary" aria-hidden="true">02</span>
                            <div>
                                <h3 className="font-medium text-gray-800">Product help</h3>
                                <p className="mt-1 text-sm leading-5 text-gray-600">Tell us which item you’re asking about and we’ll help you find an answer.</p>
                            </div>
                        </div>
                        <div className="flex gap-4 border-t border-primary/15 pt-5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white font-semibold text-primary" aria-hidden="true">03</span>
                            <div>
                                <h3 className="font-medium text-gray-800">We’ll be in touch</h3>
                                <p className="mt-1 text-sm leading-5 text-gray-600">Leave a reply-ready email address so our team can follow up with you.</p>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </main>
    )
}

export default Contact