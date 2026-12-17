import { defineComponent, onMounted, ref } from 'vue'
import './StepChecklist.css'

export default defineComponent({
  props: { id: { type: String, required: true }, steps: { type: Array as () => string[], required: true } },
  setup(props) {
    const checked = ref<string[]>([])
    onMounted(() => { try { const saved: unknown = JSON.parse(localStorage.getItem(`aar-checklist:${props.id}`) ?? '[]'); if (Array.isArray(saved)) checked.value = saved.filter((item): item is string => typeof item === 'string' && props.steps.includes(item)) } catch { /* Storage is optional. */ } })
    function toggle(step: string, value: boolean) {
      checked.value = value ? [...checked.value, step] : checked.value.filter((item) => item !== step)
      try { localStorage.setItem(`aar-checklist:${props.id}`, JSON.stringify(checked.value)) } catch { /* Keep the checklist usable without storage. */ }
    }
    function reset() {
      checked.value = []
      try { localStorage.removeItem(`aar-checklist:${props.id}`) } catch { /* Storage is optional. */ }
    }
    return () => <section class="step-checklist" aria-label="Preparation checklist">
      <header class="step-checklist__header">
        <div>
          <strong>Preparation checklist</strong>
          <p class="step-checklist__status" role="status" aria-live="polite">{checked.value.length} of {props.steps.length} complete</p>
        </div>
        {checked.value.length > 0 && <button type="button" class="step-checklist__reset" onClick={reset}>Reset</button>}
      </header>
      <progress max={props.steps.length} value={checked.value.length} aria-label="Checklist progress"/>
      <ul>{props.steps.map((step) => <li><label><input type="checkbox" checked={checked.value.includes(step)} onChange={(event) => toggle(step, (event.currentTarget as HTMLInputElement).checked)}/><span>{step}</span></label></li>)}</ul>
    </section>
  }
})
