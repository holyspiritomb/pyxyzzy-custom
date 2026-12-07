import {FormEvent, useContext, useState} from "react"
import "./LoginScreen.scss"
import ExternalLink from "./ExternalLink"
import {useMounted} from "../utils"
import {AppStateContext, ConfigContext} from "./contexts"
import ThemeButton from "./ThemeToggle"
import "7.css/dist/7.scoped.css"

const LoginScreen = () => {
  const config = useContext(ConfigContext)!
  const app = useContext(AppStateContext)!
  
  type PreviousName = string;

  function getPreviousName(): PreviousName {
    const prevName = localStorage.getItem("name");
    if (prevName) {
      return prevName as PreviousName
    } else {
      return "" as PreviousName
    }
  }

  const storedName = getPreviousName()

  const [loggingIn, setLoggingIn] = useState(false)
  const [name, setName] = useState(storedName)
  const [loginError, setLoginError] = useState(null)

  const mounted = useMounted()

  const nameProblems = []
  if (name.length < config.users.username.length.min)
    nameProblems.push(`Your name must be at least ${config.users.username.length.min} characters.`)
  if (new RegExp(`[^${config.users.username.characters}]`).test(name))
    nameProblems.push("Your name can only contain letters, numbers, dashes, underscores, spaces and some unicode abuse.")
  if (name.startsWith(" "))
    nameProblems.push("Your name can't start with a space.")
  if (name.endsWith(" "))
    nameProblems.push("Your name can't end with a space.")
  if (name.includes("  "))
    nameProblems.push("Your name can't contain two spaces in a row.")

  const canSubmit = !loggingIn && nameProblems.length === 0

  if (loginError)
    nameProblems.push(loginError === "name_in_use" ? "That name is already in use." : "Login failed with an unknown error.")

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    setLoggingIn(true)
    try {
      await app.login(name)
      localStorage.removeItem("name")
      localStorage.setItem("name", name)
      if (!mounted.is) return
      setLoginError(null)
    } catch (error) {
      if (!mounted.is) return
      setLoginError(error.code)
    }
    setLoggingIn(false)
  }

  let nameProblemList = null
  if (name !== "" && nameProblems.length) {
    nameProblemList = (
      <ul className="errors">
        {nameProblems.map(problem => (<li key={problem}>{problem}</li>))}
      </ul>
    )
  }

  const commitUrl = "https://codeberg.org/holyspiritomb/pyxyzzy/commit/" + GIT_COMMIT_HASH


  return (
    <div className="login">
      <h1>pyXyzzy</h1>
      <p className="help-text">
        pyXyzzy is a <ExternalLink href="https://www.cardsagainsthumanity.com/">Cards Against Humanity
        </ExternalLink> clone, modeled after <ExternalLink href="https://github.com/ajanata/PretendYoureXyzzy">
          Pretend You&apos;re Xyzzy</ExternalLink> but completely rewritten for a modern experience.
      </p>
      <p className="help-text">Choose a name to start playing.</p>
      {/* TODO: eslint says handleLogin is a misused promise */}
      {/* eslint-disable-next-line @typescript-eslint/no-misused-promises */}
      <form onSubmit={handleLogin}>
        <input
          type="text"
          id="login-name"
          aria-describedby="error-tooltip"
          placeholder={getPreviousName()}
          disabled={loggingIn}
          maxLength={config.users.username.length.max}
          value={name}
              // defaultValue={storedName}
          onChange={(e) => setName(e.target.value)} />
        <button type="submit" disabled={!canSubmit}>Play</button>
      </form>
      <div
        className="win7"
      >
        <div
          role="tooltip"
          id="error-tooltip"
          className="is-bottom"
          hidden={name.length == 0 || nameProblems.length == 0} >
          {nameProblemList}
        </div>
      </div>
      {/*{nameProblemList}*/}
      <div className="legal">
        <p>
          <ThemeButton />
        </p>

        <p>
          pyXyzzy is a clone of <ExternalLink href="https://www.cardsagainsthumanity.com/">Cards Against Humanity</ExternalLink> and uses its cards and rules, available under the <ExternalLink href="https://creativecommons.org/licenses/by-nc-sa/2.0/">CC BY-NC-SA 2.0</ExternalLink> license. The source code is available on <ExternalLink href="https://codeberg.org/holyspiritomb/pyxyzzy/">Codeberg</ExternalLink> (built from <ExternalLink href={commitUrl}>{GIT_COMMIT_HASH}</ExternalLink>) and licensed under the <ExternalLink href="https://opensource.org/licenses/MIT">MIT license</ExternalLink>.
        </p>

        <p>Built: {BUILD_DATE}</p>
      </div>
    </div>
  )
}

export default LoginScreen
/* vim: set ft=typescriptreact : */
