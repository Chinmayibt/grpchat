from flask import Flask, render_template, request, redirect, url_for
import uuid

app = Flask(__name__)
app.secret_key = 'GFVZDKJSVDHJ'

# In-memory task store: {id: {id, title, description, status, priority}}
tasks = {}

STATUSES = ['todo', 'in-progress', 'done']
PRIORITIES = ['low', 'medium', 'high']


@app.route('/')
def index():
    return render_template('index.html', tasks=list(tasks.values()),
                           statuses=STATUSES, priorities=PRIORITIES)


@app.route('/tasks', methods=['POST'])
def create_task():
    title = request.form.get('title', '').strip()
    if not title:
        return redirect(url_for('index'))
    task_id = str(uuid.uuid4())
    tasks[task_id] = {
        'id': task_id,
        'title': title,
        'description': request.form.get('description', '').strip(),
        'status': request.form.get('status', 'todo'),
        'priority': request.form.get('priority', 'medium'),
    }
    return redirect(url_for('index'))


@app.route('/tasks/<task_id>/edit', methods=['POST'])
def edit_task(task_id):
    if task_id not in tasks:
        return redirect(url_for('index'))
    tasks[task_id]['title'] = request.form.get('title', tasks[task_id]['title']).strip()
    tasks[task_id]['description'] = request.form.get('description', tasks[task_id]['description']).strip()
    tasks[task_id]['status'] = request.form.get('status', tasks[task_id]['status'])
    tasks[task_id]['priority'] = request.form.get('priority', tasks[task_id]['priority'])
    return redirect(url_for('index'))


@app.route('/tasks/<task_id>/status', methods=['POST'])
def update_status(task_id):
    if task_id not in tasks:
        return ('', 404)
    new_status = request.form.get('status')
    if new_status in STATUSES:
        tasks[task_id]['status'] = new_status
    return redirect(url_for('index'))


@app.route('/tasks/<task_id>/delete', methods=['POST'])
def delete_task(task_id):
    tasks.pop(task_id, None)
    return redirect(url_for('index'))


if __name__ == '__main__':
    app.run(debug=True, port=1000)
