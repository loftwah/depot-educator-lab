require "json"
require "rack"
require "rack/mock"

state = "investigating"
app = lambda do |env|
  if env["PATH_INFO"] == "/support/status"
    [200, { "content-type" => "application/json" }, [JSON.generate(state: state)]]
  else
    [404, {}, []]
  end
end

response = Rack::MockRequest.new(app).get("/support/status")
raise "Expected HTTP 200, got #{response.status}" unless response.ok?
puts JSON.generate(status: response.status, state: JSON.parse(response.body).fetch("state"),
                   rack: Rack.release, ruby: RUBY_VERSION)
