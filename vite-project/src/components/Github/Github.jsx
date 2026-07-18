import { useLoaderData, useOutletContext } from 'react-router-dom'

function Github() {
  const data = useLoaderData()
  const { isDark } = useOutletContext()
  const cardClass = isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white shadow-sm'

  return (
    <section className="mx-auto max-w-4xl px-6 py-20">
      <div className={`flex flex-col items-center gap-8 rounded-2xl border p-8 text-center sm:flex-row sm:text-left ${cardClass}`}>
        <img src={data.avatar_url} alt={`${data.login}'s GitHub avatar`} className="h-32 w-32 rounded-full ring-4 ring-orange-500/30" />
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-500">GitHub profile</p>
          <h1 className="mt-2 text-3xl font-bold">{data.name || data.login}</h1>
          <p className={`mt-3 max-w-xl ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{data.bio || 'Explore my projects, experiments, and progress as a developer.'}</p>
          <div className={`mt-5 flex flex-wrap justify-center gap-5 text-sm sm:justify-start ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            <span><strong className="text-orange-500">{data.followers}</strong> followers</span>
            <span><strong className="text-orange-500">{data.public_repos}</strong> public repositories</span>
          </div>
          <a href={data.html_url} target="_blank" rel="noreferrer" className="mt-6 inline-block rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white transition hover:bg-orange-700">Visit GitHub profile</a>
        </div>
      </div>
    </section>
  )
}

export default Github

export const githubInfoLoader = async () => {
  const response = await fetch('https://api.github.com/users/mantragupta01')
  return response.json()
}
